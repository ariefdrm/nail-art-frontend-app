import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

const STEP_LABELS = ['Pilih Layanan', 'Tanggal & Jam', 'Data Diri', 'Tinjau'] as const

type WizardProgressProps = { step: number; total: number; title: string }

/** 4-step pill bar matching FigCraft 02A-02C Stepper Box. */
export function WizardProgress({ step, total, title }: WizardProgressProps) {
  return (
    <div className="space-y-4">
      <p className="sr-only" aria-live="polite">
        Langkah {step} dari {total}: {title}
      </p>
      <ol className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-2 md:grid-cols-4">
        {STEP_LABELS.map((label, index) => {
          const number = index + 1
          const isActive = number === step
          const isDone = number < step
          return (
            <li
              key={label}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary font-semibold text-primary-foreground'
                  : isDone
                    ? 'bg-secondary text-primary'
                    : 'text-muted-foreground',
              )}
            >
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums',
                  isActive
                    ? 'bg-gold text-gold-foreground'
                    : isDone
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
                )}
                aria-hidden
              >
                {isDone ? <Check className="size-3.5" /> : number}
              </span>
              <span className="truncate">{label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
