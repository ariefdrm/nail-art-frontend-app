import { Bot, Clock, MessageCircleQuestion } from 'lucide-react'

import { ACTION_LABEL, SOURCE_LABEL, formatResponseTime } from '@/features/chatbot-logs/copy'
import { formatDateTime } from '@/lib/format'

import type { ChatLog } from '@/lib/api/types'

type ChatLogItemProps = { log: ChatLog }

export function ChatLogItem({ log }: ChatLogItemProps) {
  return (
    <li className="space-y-3 border-b border-border p-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <time dateTime={log.created_at}>{formatDateTime(log.created_at)}</time>
        <span className="rounded-full border border-border px-2 py-0.5 text-foreground">
          {ACTION_LABEL[log.action]}
        </span>
        <span>{SOURCE_LABEL[log.source]}</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock className="size-3" aria-hidden />
          {formatResponseTime(log.response_ms)}
        </span>
      </div>
      <div className="flex gap-3">
        <MessageCircleQuestion className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="font-medium break-words">
          <span className="sr-only">Pertanyaan: </span>
          {log.question}
        </p>
      </div>
      <div className="flex gap-3 text-muted-foreground">
        <Bot className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p className="text-sm break-words whitespace-pre-line">
          <span className="sr-only">Jawaban: </span>
          {log.answer}
        </p>
      </div>
    </li>
  )
}
