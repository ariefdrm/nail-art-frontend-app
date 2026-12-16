import { Flame } from 'lucide-react'

import { cn } from '@/lib/utils'

type BusyDayMarkProps = { booked: number; className?: string }

/** The day is busy because of its real bookings: solid and with the count. */
export function BusyDayMark({ booked, className }: BusyDayMarkProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 rounded-full border border-foreground bg-foreground px-1.5 text-xs font-semibold text-background tabular-nums',
        className,
      )}
    >
      <Flame className="size-3" aria-hidden />
      <span>
        Ramai<span className="sr-only">: {booked} reservasi</span>
        <span aria-hidden> · {booked}</span>
      </span>
    </span>
  )
}
