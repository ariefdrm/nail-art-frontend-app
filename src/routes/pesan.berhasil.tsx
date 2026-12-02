import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'

import { BookingSuccess } from '@/features/booking/components/booking-success'
import { CustomerLayout } from '@/layouts/customer-layout'

export const Route = createFileRoute('/pesan/berhasil')({
  component: BookingSuccessPage,
  ssr: false,
})

function BookingSuccessPage() {
  const booking = useLocation({ select: (location) => location.state.booking })
  const whatsappOpened = useLocation({
    select: (location) => location.state.whatsappOpened === true,
  })
  const navigate = useNavigate()

  // Kept in the history entry next to the booking, so a reload still shows the ticket.
  function showTicket() {
    void navigate({
      to: '/pesan/berhasil',
      replace: true,
      state: (previous) => ({ ...previous, whatsappOpened: true }),
    })
  }

  return (
    <CustomerLayout>
      <BookingSuccess
        booking={booking}
        whatsappOpened={whatsappOpened}
        onWhatsAppOpen={showTicket}
      />
    </CustomerLayout>
  )
}
