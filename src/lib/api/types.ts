import type { components } from './schema.gen'

type Schemas = components['schemas']

/** Response schemas always carry their fields, the generator marks them optional. */
export type BookingStatus = Schemas['BookingStatus']
export type Service = Required<Schemas['Service']>
export type Artist = Required<Schemas['Artist']>
/** A booking embeds its service and artist in full. */
export type Booking = Omit<Required<Schemas['Booking']>, 'service' | 'artist'> & {
  service: Service
  artist: Artist
}
/** What `POST /bookings` returns: the booking plus the link to confirm it with the studio. */
export type BookingCreated = Booking & { whatsapp_url: string | null }
export type Slot = Required<Schemas['Slot']>
export type Availability = Required<Schemas['Availability']>
export type BusinessHour = Schemas['BusinessHour']
export type BlockedSlot = Required<Schemas['BlockedSlot']>
export type AffectedBooking = Required<Schemas['AffectedBooking']>
export type BlockCheck = { can_block: boolean; conflicts: AffectedBooking[] }
export type BlockedSlotCreated = BlockedSlot & { affected_bookings: AffectedBooking[] }
export type Admin = Required<Schemas['Admin']>
export type TokenPair = Required<Schemas['TokenPair']>
export type Notification = Required<Schemas['Notification']>
export type DashboardSummary = Required<Schemas['DashboardSummary']>
export type ServiceInput = Schemas['ServiceInput']
export type ArtistInput = Schemas['ArtistInput']
export type Pagination = Required<Schemas['Pagination']>
export type ApiErrorBody = Schemas['Error']

export type Paginated<T> = { data: T[]; meta: Pagination }
/** What `POST /chatbot` returns: the assistant's text and what to offer next to it. */
export type ChatbotAnswer = Required<Schemas['ChatbotAnswer']>
/** One answered chatbot question in the owner's history (`GET /admin/chatbot/logs`). */
export type ChatLog = Required<Schemas['ChatLog']>
export type ChatbotAction = ChatLog['action']
export type ChatbotSource = ChatLog['source']
/** `GET /admin/forecast/busy-days`: real bookings per day next to the data science forecast. */
export type BusyDaysForecast = Omit<Required<Schemas['BusyDaysForecast']>, 'days'> & {
  days: BusyDay[]
}
/** One day: the real number of bookings and whether that makes it busy, plus the forecast, kept apart. */
export type BusyDay = Schemas['BusyDay'] & {
  date: string
  booked: number
  busy: boolean
  forecast_level: 'busy' | 'normal' | 'quiet' | null
  expected_bookings: number | null
}
