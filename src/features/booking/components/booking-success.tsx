import { Link } from '@tanstack/react-router'
import { CircleCheck, Copy, Info, MessageCircle } from 'lucide-react'
import { useEffect } from 'react'
import { toast } from 'sonner'

import { BookingCode } from '@/components/common/booking-code'
import { DownloadReceiptButton } from '@/components/common/download-receipt-button'
import { EmptyState } from '@/components/common/empty-state'
import { StatusBadge } from '@/components/common/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { useSavedBookings } from '@/hooks/use-saved-bookings'
import { formatDate, formatRupiah, formatTime } from '@/lib/format'
import { isWhatsAppUrl } from '@/lib/links'
import { cn } from '@/lib/utils'

import { WhatsAppConfirmStep } from './whatsapp-confirm-step'

import type { BookingConfirmation } from '@/features/booking/api'

type BookingSuccessProps = {
  booking: BookingConfirmation | undefined
  whatsappOpened: boolean
  onWhatsAppOpen: () => void
}

export function BookingSuccess({ booking, whatsappOpened, onWhatsAppOpen }: BookingSuccessProps) {
  const { add } = useSavedBookings()
  const whatsappUrl = isWhatsAppUrl(booking?.whatsapp_url) ? booking.whatsapp_url : null
  // The ticket waits for the WhatsApp step; without a studio link there is nothing to wait for.
  const awaitingWhatsApp = whatsappUrl !== null && !whatsappOpened
  const savedCode = awaitingWhatsApp ? undefined : booking?.booking_code
  const serviceName = booking?.service_name
  const startAt = booking?.start_at

  // Remember the code on this device so it can be found again on the lookup page.
  useEffect(() => {
    if (savedCode && serviceName && startAt) {
      add({ code: savedCode, service_name: serviceName, start_at: startAt })
    }
  }, [savedCode, serviceName, startAt, add])

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl py-16">
        <EmptyState
          headingLevel="h1"
          title="Tidak ada pemesanan untuk ditampilkan"
          description="Kode booking hanya ditampilkan sekali setelah Anda memesan. Gunakan kode dan nomor HP Anda untuk mengecek pesanan."
          action={
            <Link to="/cek-booking" className={buttonVariants({ variant: 'outline' })}>
              Cek status pesanan
            </Link>
          }
        />
      </div>
    )
  }

  if (whatsappUrl && awaitingWhatsApp) {
    return <WhatsAppConfirmStep booking={booking} url={whatsappUrl} onOpen={onWhatsAppOpen} />
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.success('Kode booking disalin')
    } catch {
      toast.error('Kode tidak dapat disalin. Salin secara manual.')
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl py-8 md:py-12">
      <div className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-status-confirmed">
            <CircleCheck className="size-8 text-status-confirmed-foreground" aria-hidden />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground">
            Pemesanan terkirim
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Jadwal Anda telah tercatat di sistem antrean studio kami.
          </p>
        </div>

        <section aria-labelledby="code-title" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
            <div>
              <h2 id="code-title" className="text-xs font-medium text-muted-foreground">
                Kode booking Anda
              </h2>
              <BookingCode
                code={booking.booking_code}
                className="mt-0.5 text-2xl font-bold text-primary"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-full bg-card"
              onClick={() => void copyCode(booking.booking_code)}
            >
              <Copy aria-hidden />
              Salin
            </Button>
          </div>
          <div className="flex justify-center">
            <StatusBadge status={booking.status} />
          </div>
        </section>

        <dl className="divide-y divide-border rounded-xl border border-border bg-background/50 text-sm">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">Layanan</dt>
            <dd className="text-right font-semibold text-foreground">{booking.service_name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">Tanggal &amp; jam</dt>
            <dd className="text-right font-semibold text-foreground tabular-nums">
              {formatDate(booking.start_at)}, {formatTime(booking.start_at)} WIB
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">Total biaya</dt>
            <dd className="text-right text-base font-bold text-primary tabular-nums">
              {formatRupiah(booking.total_price)}
            </dd>
          </div>
        </dl>

        <Alert>
          <Info aria-hidden />
          <AlertTitle>Pemilik akan mengonfirmasi pesanan Anda</AlertTitle>
          <AlertDescription>
            Unduh bukti atau simpan kode ini bersama nomor HP Anda untuk mengecek atau membatalkan
            pesanan. Kode juga tersimpan di perangkat ini (tanpa nomor HP).
          </AlertDescription>
        </Alert>

        <div className="space-y-3 pt-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: 'lg', variant: 'outline' }),
                'w-full rounded-full',
              )}
            >
              <MessageCircle aria-hidden />
              Kirim ulang pesan WhatsApp
            </a>
          )}
          <Link
            to="/cek-booking"
            className={cn(buttonVariants({ size: 'lg' }), 'w-full rounded-full')}
          >
            Cek status pesanan
          </Link>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/"
              className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'rounded-full')}
            >
              Kembali ke beranda
            </Link>
            <DownloadReceiptButton receipt={booking} className="w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
