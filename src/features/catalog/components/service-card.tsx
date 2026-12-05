import { ArrowRight, Clock } from 'lucide-react'

import { ServiceImage } from '@/components/common/service-image'
import { formatCategory, formatDuration, formatRupiah } from '@/lib/format'
import { cn } from '@/lib/utils'

import type { Service } from '@/lib/api/types'

type ServiceCardProps = {
  service: Service
  /** Renders the card's interactive root, so the caller decides between a link and a button. */
  children: (content: React.ReactNode, className: string) => React.ReactNode
}

/** Presentational: no frame, no background (DESIGN_SPEC.md section 5.7). */
export function ServiceCard({ service, children }: ServiceCardProps) {
  const content = (
    <div className="flex h-full flex-col">
      <span className="mt-4 block font-display text-lg font-bold text-foreground group-hover:underline">
        {service.name}
      </span>
      <div className="relative order-first overflow-hidden rounded-xl">
        <ServiceImage service={service} className="aspect-[16/10] rounded-xl border-0" />
        <span className="absolute top-3 left-3 rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
          {formatCategory(service.category)}
        </span>
      </div>

      <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
        <Clock className="size-3.5 text-gold" aria-hidden />
        {formatDuration(service.duration_minutes)} · Pengerjaan Rapi &amp; Teliti
      </span>

      {/* Wraps in the two-column phone grid, where price and button do not fit on one line. */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <span className="block text-[11px] text-muted-foreground">Mulai dari</span>
          <span className="block text-lg font-bold text-primary tabular-nums">
            {formatRupiah(service.price)}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
          Pilih Layanan
          <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </div>
  )
  return children(
    content,
    cn(
      'group block h-full w-full rounded-2xl border border-border bg-card p-4 text-left transition-colors outline-none hover:border-gold',
      'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    ),
  )
}
