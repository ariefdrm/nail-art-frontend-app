import { cn } from '@/lib/utils'

type WordmarkProps = { className?: string }

export function Wordmark({ className }: WordmarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <img
        src="/logo-medallion.svg"
        alt=""
        aria-hidden
        className="size-10 rounded-lg object-cover"
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-primary">
          The Nail Palace
        </span>
        <span className="mt-1 text-[9px] font-medium tracking-[0.2em] text-gold uppercase">
          Nail Art Studio
        </span>
      </span>
    </span>
  )
}
