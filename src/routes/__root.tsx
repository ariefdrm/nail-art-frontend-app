import { TanStackDevtools } from '@tanstack/react-devtools'
import { QueryClientProvider } from '@tanstack/react-query'
import { HeadContent, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'

import { OfflineBanner } from '@/components/common/offline-banner'
import { PwaRegister } from '@/components/common/pwa-register'
import { Toaster } from '@/components/ui/sonner'
import appCss from '@/styles.css?url'

import type { QueryClient } from '@tanstack/react-query'

type RouterContext = { queryClient: QueryClient }

// Link previews (WhatsApp, Instagram, Telegram...) need absolute URLs and read the HTML without
// running JavaScript, so these tags live in the root document that is built ahead of time. There
// is no og:url or canonical on purpose: every page shares this document, so a fixed URL would make
// links to /layanan or /pesan preview as the home page.
const SITE_URL = 'https://the-nail-palace.vercel.app'
const SITE_NAME = 'The Nail Palace'
const SITE_TITLE = 'The Nail Palace | Reservasi Nail Art Online di Jambi'
const SITE_DESCRIPTION =
  'Lihat layanan dan harga nail art, pilih jam yang masih kosong, dan pesan langsung secara online tanpa perlu akun. Studio nail art di Jambi.'
const SHARE_IMAGE = `${SITE_URL}/images/og-image.png`

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: SITE_TITLE },
      { name: 'description', content: SITE_DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: 'id_ID' },
      { property: 'og:title', content: SITE_TITLE },
      { property: 'og:description', content: SITE_DESCRIPTION },
      { property: 'og:image', content: SHARE_IMAGE },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'Logo The Nail Palace, reservasi nail art online di Jambi',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: SITE_TITLE },
      { name: 'twitter:description', content: SITE_DESCRIPTION },
      { name: 'twitter:image', content: SHARE_IMAGE },
      { name: 'theme-color', content: '#4a1521' },
      { name: 'application-name', content: 'The Nail Palace' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-title', content: 'Nail Palace' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'icon', type: 'image/svg+xml', href: '/logo-medallion.svg' },
      { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { queryClient } = Route.useRouteContext()

  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <OfflineBanner />
          <PwaRegister />
          {children}
          <Toaster position="bottom-right" />
        </QueryClientProvider>
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[{ name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> }]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}
