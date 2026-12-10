import { TrendingDown, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { BusyLevel } from '@/lib/api/types'

const MARKS = {
  busy: { label: 'Ramai', Icon: TrendingUp },
  quiet: { label: 'Sepi', Icon: TrendingDown },
} as const

type BusyDayMarkProps = { level: BusyLevel; className?: string }

/** A forecast marker: icon plus word, never color alone. Normal days carry no marker. */
export function BusyDayMark({ level, className }: BusyDayMarkProps) {
  if (level === 'normal') return null
  const { label, Icon } = MARKS[level]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-border px-1.5 text-xs',
        level === 'busy' ? 'font-semibold text-foreground' : 'text-muted-foreground',
        className,
      )}
      title={`Prakiraan: hari ${label.toLowerCase()}`}
    >
      <Icon className="size-3" aria-hidden />
      <span>
        <span className="sr-only">Prakiraan hari </span>
        {label}
      </span>
    </span>
  )
}
