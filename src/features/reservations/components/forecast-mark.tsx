import { TrendingDown, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'

const MARKS = {
  busy: { label: 'Prakiraan ramai', Icon: TrendingUp },
  quiet: { label: 'Prakiraan sepi', Icon: TrendingDown },
} as const

type ForecastMarkProps = { level: 'busy' | 'quiet'; className?: string }

/** The model's guess, not a fact: dashed, muted and worded as a forecast. */
export function ForecastMark({ level, className }: ForecastMarkProps) {
  const { label, Icon } = MARKS[level]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-dashed border-border px-1.5 text-xs text-muted-foreground italic',
        className,
      )}
      title="Tebakan model Data Science dari pola hari dalam seminggu, bukan jumlah reservasi"
    >
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  )
}
