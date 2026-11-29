import { Link } from '@tanstack/react-router'
import { CheckCircle2, Sparkles } from 'lucide-react'

import { cn } from '@/lib/utils'

type HeroVisualProps = { className?: string }

/** Studio showcase card on the home hero matching the v2 Figma design. */
export function HeroVisual({ className }: HeroVisualProps) {
  return (
    <div className={cn('rounded-2xl border border-border bg-card p-5', className)}>
      <div className="relative overflow-hidden rounded-xl">
        <img
          src="/images/hero-studio.jpg"
          alt="Hasil nail art The Nail Palace Studio"
          className="aspect-[16/10] w-full object-cover"
        />
        <img
          src="/logo-medallion.svg"
          alt=""
          aria-hidden
          className="absolute top-3 left-3 size-11 rounded-lg object-cover"
        />

        <div className="absolute inset-x-0 bottom-0 bg-card/90 px-4 py-3 backdrop-blur-xs">
          <h2 className="font-display text-lg font-bold text-foreground">
            The Nail Palace Studio Experience
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Almond Nude · French Chrome · 3D Floral · Velvet Cat-Eye
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <Link
          to="/pesan"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-semibold text-primary transition-colors hover:border-gold"
        >
          <CheckCircle2 className="size-4 shrink-0 text-status-confirmed-foreground" aria-hidden />
          Slot Hari Ini Masih Tersedia
        </Link>
        <Link
          to="/layanan"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-gold"
        >
          <Sparkles className="size-4 shrink-0 text-gold" aria-hidden />
          Info Harga &amp; Layanan Jelas
        </Link>
      </div>
    </div>
  )
}
