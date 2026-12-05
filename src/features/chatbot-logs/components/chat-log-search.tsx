import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

const DEBOUNCE_MS = 300

type ChatLogSearchProps = {
  /** The value currently in the URL. Remount (change `key`) to reset it from outside. */
  value: string
  onChange: (value: string) => void
}

export function ChatLogSearch({ value, onChange }: ChatLogSearchProps) {
  const [text, setText] = useState(value)
  const debounced = useDebouncedValue(text, DEBOUNCE_MS)

  useEffect(() => {
    if (debounced !== value) onChange(debounced)
  }, [debounced, value, onChange])

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        aria-label="Cari riwayat chatbot"
        placeholder="Cari kata di pertanyaan atau jawaban"
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        className="h-11 pl-9"
      />
    </div>
  )
}
