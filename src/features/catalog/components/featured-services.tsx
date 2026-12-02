import { Link } from '@tanstack/react-router'
import { ArrowRight, Sparkles } from 'lucide-react'

import { EmptyState } from '@/components/common/empty-state'
import { ErrorState } from '@/components/common/error-state'
import { Reveal } from '@/components/common/reveal'
import { buttonVariants } from '@/components/ui/button'
import { useServicesQuery } from '@/lib/api/public-queries'
import { cn } from '@/lib/utils'

import { ServiceCard } from './service-card'
import { ServiceGrid, ServiceGridSkeleton } from './service-grid'

const FEATURED_COUNT = 3

/** Home page section: the first services from the catalog (FE-01). */
export function FeaturedServices() {
  const query = useServicesQuery()

  return (
    <section className="py-16 md:py-20" aria-labelledby="featured-title">
      <div className="mb-10 text-center">
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">
          Katalog Layanan &amp; Perawatan
        </p>
        <h2
          id="featured-title"
          className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl"
        >
          Pilihan Perawatan Sempurna untuk Kukumu
        </h2>
      </div>

      {query.isPending ? <ServiceGridSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : null}
      {query.isSuccess && query.data.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-6" aria-hidden />}
          title="Layanan sedang disiapkan"
          description="Daftar layanan akan tampil di sini begitu studio selesai menyusunnya."
        />
      ) : null}
      {query.isSuccess && query.data.length > 0 ? (
        <>
          <ServiceGrid className="lg:[&>li:nth-child(3n+2)]:mt-12">
            {query.data.slice(0, FEATURED_COUNT).map((service, index) => (
              <li key={service.id}>
                <Reveal index={index % 3}>
                  <ServiceCard service={service}>
                    {(content, className) => (
                      <Link to="/layanan" search={{ layanan: service.id }} className={className}>
                        {content}
                      </Link>
                    )}
                  </ServiceCard>
                </Reveal>
              </li>
            ))}
          </ServiceGrid>
          <div className="mt-10 flex justify-center">
            <Link
              to="/layanan"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'gap-2 rounded-full bg-card px-7',
              )}
            >
              Lihat semua layanan
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </>
      ) : null}
    </section>
  )
}
