import { ExternalLink } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'

type AnalyticsEmbedProps = {
  url: string
}

/** Streamlit hides its own chrome and allows framing with `embed=true`. */
function embedUrl(url: string): string {
  const parsed = new URL(url)
  parsed.searchParams.set('embed', 'true')
  return parsed.toString()
}

/** The data science team's dashboard, shown inside the admin dashboard. */
export function AnalyticsEmbed({ url }: AnalyticsEmbedProps) {
  return (
    <section aria-labelledby="analytics-title" className="space-y-4 border-t border-border pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-prose">
          <h2 id="analytics-title" className="font-display text-2xl font-medium tracking-tight">
            Analisis Data Science
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Dari tim Data Science. Data bawaannya adalah data dummy, bukan reservasi di aplikasi
            ini; untuk memakai data Anda, unduh CSV di menu Ekspor lalu pilih &quot;Unggah CSV&quot;
            di bawah.
          </p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: 'outline' })}
        >
          <ExternalLink aria-hidden />
          Buka di tab baru
        </a>
      </div>
      <iframe
        src={embedUrl(url)}
        title="Dasbor analitik Data Science"
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
        className="h-[80vh] min-h-128 w-full rounded-lg border border-border"
      />
    </section>
  )
}
