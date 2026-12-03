import { Link } from '@tanstack/react-router'
import { ArrowRight, Star } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { HeroVisual } from './hero-visual'

const HIGHLIGHTS = [
  { title: '4.9', label: 'Rating Ulasan', hasStar: true },
  { title: 'Tanpa Akun', label: 'Dan tanpa kata sandi', hasStar: false },
  { title: 'Setiap Pesanan', label: 'Dikonfirmasi pemilik studio', hasStar: false },
  { title: 'Anti-Bentrok', label: 'Slot Terkunci Real-Time', hasStar: false },
] as const

/** The home page's one loud moment: luxury headline beside the studio showcase card. */
export function Hero() {
  return (
    <section
      className="relative right-1/2 left-1/2 -mr-[50vw] -ml-[50vw] w-screen overflow-hidden"
      aria-labelledby="hero-title"
    >
      <img
        src="/images/hero-banner.jpg"
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/90 to-background/70"
      />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 md:pt-16 md:pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:px-8">
        <div>
          <h1
            id="hero-title"
            className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-foreground md:text-5xl lg:text-[52px]"
          >
            Jadikan Jemarimu Lebih Anggun &amp; Berkilau Setiap Hari
          </h1>
          <div />
          <p className="rise rise-3 text-based mt-6 max-w-prose leading-relaxed text-muted-foreground">
            Pilihan desain nail art estetik dengan pengerjaan teliti, higienis, dan bahan gel
            berkualitas. Lihat katalog layanan atau pilih slot jadwal kosong secara mandiri tanpa
            antre.
          </p>
          <div className="rise rise-4 mt-8 flex flex-wrap gap-3">
            <Link
              to="/pesan"
              className={cn(buttonVariants({ size: 'xl' }), 'gap-2 rounded-full px-7')}
            >
              Pesan sekarang
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              to="/cek-booking"
              className={cn(
                buttonVariants({ size: 'xl', variant: 'outline' }),
                'rounded-full bg-card px-7',
              )}
            >
              Cek booking
            </Link>
          </div>

          {/* The text column is only about half the container from lg up, so use two columns there. */}
          <ul className="rise rise-4 mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-4 lg:grid-cols-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex min-w-0 flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-lg leading-tight font-bold text-foreground tabular-nums">
                  {item.title}
                  {item.hasStar ? <Star className="size-4 text-gold" aria-hidden /> : null}
                </span>
                <span className="text-xs leading-snug text-muted-foreground">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <HeroVisual className="rise rise-4" />
      </div>
    </section>
  )
}
