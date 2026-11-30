import { Info, MessageCircle } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { buttonVariants } from '@/components/ui/button'
import { formatDate, formatRupiah, formatTime } from '@/lib/format'

import type { BookingConfirmation } from '@/features/booking/api'

type WhatsAppConfirmStepProps = {
  booking: BookingConfirmation
  url: string
  onOpen: () => void
}

/** Shown before the ticket: the customer sends the prefilled confirmation to the studio. */
export function WhatsAppConfirmStep({ booking, url, onOpen }: WhatsAppConfirmStepProps) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-8 py-8 md:py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Satu langkah lagi</h1>
        <p className="text-muted-foreground">
          Kirim konfirmasi ke studio lewat WhatsApp untuk mendapatkan tiket booking.
        </p>
      </div>

      <p className="font-medium tabular-nums">
        {booking.service_name}, {formatDate(booking.start_at)}, {formatTime(booking.start_at)} WIB,{' '}
        {formatRupiah(booking.total_price)}
      </p>

      <Alert>
        <Info aria-hidden />
        <AlertTitle>Jangan tutup halaman ini</AlertTitle>
        <AlertDescription>
          Pesan sudah disiapkan. Tekan tombol di bawah, kirim pesannya di WhatsApp, lalu kembali ke
          halaman ini untuk melihat tiket Anda.
        </AlertDescription>
      </Alert>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        // Deferred so this link is still on the page while the browser opens it.
        onClick={() => window.setTimeout(onOpen, 0)}
        className={buttonVariants({ size: 'lg', className: 'w-full' })}
      >
        <MessageCircle aria-hidden />
        Kirim via WhatsApp
      </a>
    </div>
  )
}
