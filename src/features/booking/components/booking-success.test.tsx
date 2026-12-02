import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { listSavedBookings } from '@/lib/saved-bookings'
import { renderWithRouter } from '@/test/render-with-router'

import { BookingSuccess } from './booking-success'

import type { BookingConfirmation } from '@/features/booking/api'

const WA_URL = 'https://wa.me/6281200000000?text=Halo'

const BOOKING: BookingConfirmation = {
  booking_code: 'NP-20261112-A7K2',
  status: 'pending',
  service_name: 'Gel Polish',
  artist_name: 'Owner',
  start_at: '2026-11-12T10:00:00+07:00',
  end_at: '2026-11-12T11:30:00+07:00',
  total_price: 150000,
  whatsapp_url: WA_URL,
}

async function renderSuccess(
  booking: BookingConfirmation | undefined,
  whatsappOpened = false,
  onWhatsAppOpen = vi.fn(),
) {
  await renderWithRouter(
    <BookingSuccess
      booking={booking}
      whatsappOpened={whatsappOpened}
      onWhatsAppOpen={onWhatsAppOpen}
    />,
  )
  return onWhatsAppOpen
}

describe('BookingSuccess', () => {
  beforeEach(() => localStorage.clear())

  it('asks for the WhatsApp confirmation before showing the ticket', async () => {
    const onOpen = await renderSuccess(BOOKING)
    const link = screen.getByRole('link', { name: 'Kirim via WhatsApp' })
    expect(link).toHaveAttribute('href', WA_URL)
    expect(link).toHaveAttribute('target', '_blank')
    expect(screen.queryByText('NP-20261112-A7K2')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Unduh bukti' })).not.toBeInTheDocument()
    expect(listSavedBookings()).toEqual([])

    await userEvent.click(link)
    await waitFor(() => expect(onOpen).toHaveBeenCalledOnce())
  })

  it('shows the ticket once the WhatsApp link has been opened', async () => {
    await renderSuccess(BOOKING, true)
    expect(screen.getByText('NP-20261112-A7K2')).toBeInTheDocument()
    expect(screen.getByText('Menunggu konfirmasi')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salin' })).toBeInTheDocument()
    expect(screen.getByText(/Rp150\.000/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Unduh bukti' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kirim ulang pesan WhatsApp' })).toHaveAttribute(
      'href',
      WA_URL,
    )
    expect(listSavedBookings().map((item) => item.code)).toEqual(['NP-20261112-A7K2'])
  })

  it.each([null, 'https://evil.example/6281200000000'])(
    'shows the ticket right away without a usable studio link (%s)',
    async (url) => {
      await renderSuccess({ ...BOOKING, whatsapp_url: url })
      expect(screen.getByText('NP-20261112-A7K2')).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument()
    },
  )

  it('points to the lookup page when there is nothing to show (page reloaded)', async () => {
    await renderSuccess(undefined)
    expect(screen.getByText('Tidak ada pemesanan untuk ditampilkan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cek status pesanan' })).toBeInTheDocument()
  })
})
