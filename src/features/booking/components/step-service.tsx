import { Check } from 'lucide-react'

import { EmptyState } from '@/components/common/empty-state'
import { ErrorState } from '@/components/common/error-state'
import { ServiceImage } from '@/components/common/service-image'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCategory, formatDuration, formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import type { Service } from '@/lib/api/types'

export type ServicesState = {
  services: Service[] | undefined
  isPending: boolean
  error: unknown
  onRetry: () => void
}

type StepServiceProps = {
  state: ServicesState
  selectedId: string | undefined
  onSelect: (service: Service) => void
}

export function StepService({ state, selectedId, onSelect }: StepServiceProps) {
  if (state.isPending) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Memuat layanan">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-20 w-full" />
        ))}
      </div>
    )
  }
  if (state.error) return <ErrorState error={state.error} onRetry={state.onRetry} />
  if (!state.services || state.services.length === 0) {
    return (
      <EmptyState
        title="Belum ada layanan"
        description="Pemesanan dibuka setelah studio menambahkan layanan."
      />
    )
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {state.services.map((service) => {
        const isSelected = service.id === selectedId
        return (
          <li key={service.id}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(service)}
              className={cn(
                'flex h-full w-full flex-col justify-between gap-4 rounded-2xl border bg-background p-4 text-left transition-colors outline-none',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                isSelected ? 'border-2 border-primary bg-card' : 'border-border hover:border-gold',
              )}
            >
              <div className="flex w-full gap-4">
                <ServiceImage service={service} className="w-20 shrink-0 self-start rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-gold uppercase">
                      {formatCategory(service.category)}
                    </span>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                        <Check className="size-3" aria-hidden />
                        Terpilih
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 block font-display text-base font-bold text-foreground">
                    {service.name}
                  </span>
                  {service.description ? (
                    <span className="mt-1 line-clamp-2 block text-xs text-muted-foreground">
                      {service.description}
                    </span>
                  ) : null}
                </div>
              </div>

              <span className="block border-t border-border pt-3 text-sm font-bold text-primary tabular-nums">
                {formatRupiah(service.price)} ·{' '}
                <span className="font-normal text-muted-foreground">
                  {formatDuration(service.duration_minutes)}
                </span>
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
