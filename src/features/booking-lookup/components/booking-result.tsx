import { TriangleAlert } from 'lucide-react'

import { BookingCode } from '@/components/common/booking-code'
import { DownloadReceiptButton } from '@/components/common/download-receipt-button'
import { StatusBadge } from '@/components/common/status-badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { receiptFromBooking } from '@/lib/booking-receipt'
import { formatDate, formatRupiah, formatTime } from '@/lib/format'

import { CancelBookingDialog } from './cancel-booking-dialog'

import type { Booking } from '@/lib/api/types'

type BookingResultProps = {
  booking: Booking
  isCancelling: boolean
  isBlocked: boolean
  onCancel: (reason: string) => void
}

export function BookingResult({ booking, isCancelling, isBlocked, onCancel }: BookingResultProps) {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed'

  return (
    <section
      aria-labelledby="result-title"
      className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2
            id="result-title"
            className="text-xs font-semibold tracking-wider text-muted-foreground uppercase"
          >
            Kode Reservasi
          </h2>
          <BookingCode
            code={booking.booking_code}
            className="mt-1 block text-2xl font-bold text-primary"
          />
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <dl className="divide-y divide-border text-sm">
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Layanan terpilih</dt>
          <dd className="text-right font-semibold text-foreground">{booking.service.name}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Tanggal &amp; jam kunjungan</dt>
          <dd className="text-right font-semibold text-foreground tabular-nums">
            {formatDate(booking.start_at)}, {formatTime(booking.start_at)} -{' '}
            {formatTime(booking.end_at)} WIB
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Artist</dt>
          <dd className="text-right font-semibold text-foreground">{booking.artist.name}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted-foreground">Pembayaran</dt>
          <dd className="text-right font-bold text-primary tabular-nums">
            {formatRupiah(booking.total_price)}
          </dd>
        </div>
      </dl>

      <div className="rounded-xl bg-secondary/70 px-4 py-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Daftar Status Sistem Reservasi:</p>
        <p className="mt-0.5">
          Menunggu Konfirmasi · Dikonfirmasi · Selesai · Dibatalkan · Tidak Hadir
        </p>
      </div>

      {booking.schedule_conflict ? (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden />
          <AlertDescription>
            Jadwal Anda terpengaruh perubahan jadwal studio. Pemilik akan menghubungi Anda.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-3 pt-1 sm:grid-cols-2">
        <DownloadReceiptButton
          receipt={receiptFromBooking(booking)}
          className="w-full rounded-full"
        />
        {canCancel ? (
          <CancelBookingDialog
            bookingCode={booking.booking_code}
            isPending={isCancelling}
            isBlocked={isBlocked}
            onConfirm={onCancel}
          />
        ) : null}
      </div>
    </section>
  )
}
