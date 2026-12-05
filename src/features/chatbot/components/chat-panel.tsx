import { Link } from '@tanstack/react-router'
import { Loader2, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { useAskChatbotMutation } from '@/features/chatbot/queries'
import { QUESTION_MAX_LENGTH, questionSchema } from '@/features/chatbot/schemas'
import { toApiError } from '@/lib/api/errors'
import { rateLimitedMessage } from '@/lib/copy'
import { isHttpUrl } from '@/lib/links'

import type { ChatbotAnswer } from '@/lib/api/types'

const EXAMPLES = [
  'Berapa harga Manicure Basic?',
  'Jam buka studio kapan?',
  'Bagaimana cara memesan?',
] as const

const UNAVAILABLE =
  'Asisten sedang tidak tersedia. Anda tetap bisa memesan atau mengecek pesanan lewat tombol di bawah.'

type DistributiveOmit<T, TKey extends keyof T> = T extends unknown ? Omit<T, TKey> : never

type Message =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; answer: ChatbotAnswer }
  | { id: number; role: 'error'; text: string }

/** Turns an assistant reply into text with clickable http(s) links; everything else stays plain text. */
function AnswerText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g)
  return (
    <p className="wrap-anywhere whitespace-pre-wrap">
      {parts.map((part, index) =>
        isHttpUrl(part) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  )
}

function Shortcuts({ action, onNavigate }: { action: string; onNavigate: () => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {(action === 'book' || action === 'unsure') && (
        <Button size="sm" render={<Link to="/pesan" onClick={onNavigate} />}>
          Pesan sekarang
        </Button>
      )}
      {action === 'lookup' && (
        <Button size="sm" render={<Link to="/cek-booking" onClick={onNavigate} />}>
          Cek booking
        </Button>
      )}
    </div>
  )
}

export function ChatPanel({ onNavigate }: { onNavigate: () => void }) {
  // The conversation lives in memory only: questions can contain personal data, so nothing goes to storage.
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [validation, setValidation] = useState<string | null>(null)
  const nextId = useRef(1)
  const endRef = useRef<HTMLDivElement>(null)
  const ask = useAskChatbotMutation()

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, ask.isPending])

  const push = (message: DistributiveOmit<Message, 'id'>) =>
    setMessages((current) => [...current, { ...message, id: nextId.current++ }])

  function send(raw: string) {
    const parsed = questionSchema.safeParse(raw)
    if (!parsed.success) {
      setValidation(parsed.error.issues[0]?.message ?? 'Pertanyaan tidak valid.')
      return
    }
    setValidation(null)
    setDraft('')
    push({ role: 'user', text: parsed.data })
    ask.mutate(parsed.data, {
      onSuccess: (answer) => push({ role: 'assistant', answer }),
      onError: (error) => {
        const apiError = toApiError(error)
        if (apiError.status === 429) {
          push({ role: 'error', text: rateLimitedMessage(apiError.retryAfter) })
        } else if (apiError.status === 422) {
          setValidation(apiError.details[0]?.message ?? 'Pertanyaan tidak valid.')
        } else {
          push({ role: 'error', text: UNAVAILABLE })
        }
      },
    })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SheetHeader className="border-b pr-12">
        <SheetTitle>Asisten The Nail Palace</SheetTitle>
        <SheetDescription>
          Tanya layanan, harga, jam buka, atau cara memesan. Jangan menulis nomor HP atau data
          pribadi.
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Contoh pertanyaan:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <Button
                  key={example}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={ask.isPending}
                  onClick={() => send(example)}
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) => {
          if (message.role === 'user') {
            return (
              <div
                key={message.id}
                className="ml-8 rounded-lg bg-primary p-3 text-primary-foreground"
              >
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            )
          }
          if (message.role === 'error') {
            return (
              <div
                key={message.id}
                role="alert"
                className="mr-8 rounded-lg border p-3 text-destructive"
              >
                <p>{message.text}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    render={<Link to="/pesan" onClick={onNavigate} />}
                  >
                    Pesan sekarang
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    render={<Link to="/cek-booking" onClick={onNavigate} />}
                  >
                    Cek booking
                  </Button>
                </div>
              </div>
            )
          }
          return (
            <div key={message.id} className="mr-8 rounded-lg bg-muted p-3">
              <AnswerText text={message.answer.answer} />
              {message.answer.source === 'fallback' && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Mode terbatas: jawaban standar.
                </p>
              )}
              <Shortcuts action={message.answer.action} onNavigate={onNavigate} />
            </div>
          )
        })}
        {ask.isPending && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Asisten sedang mengetik...
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form
        noValidate
        className="space-y-2 border-t p-4"
        onSubmit={(event) => {
          event.preventDefault()
          send(draft)
        }}
      >
        <label htmlFor="chat-question" className="sr-only">
          Pertanyaan Anda
        </label>
        <Textarea
          id="chat-question"
          value={draft}
          rows={2}
          maxLength={QUESTION_MAX_LENGTH + 100}
          placeholder="Tulis pertanyaan..."
          aria-invalid={validation ? true : undefined}
          aria-describedby={validation ? 'chat-question-error' : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              if (!ask.isPending) send(draft)
            }
          }}
        />
        {validation && (
          <p id="chat-question-error" role="alert" className="text-sm text-destructive">
            {validation}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={ask.isPending}>
          <Send aria-hidden="true" />
          Kirim
        </Button>
      </form>
    </div>
  )
}
