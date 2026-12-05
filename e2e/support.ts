import { expect } from '@playwright/test'

import type { APIRequestContext, Page } from '@playwright/test'

export const API_URL = process.env.E2E_API_URL ?? 'http://localhost:3000/api/v1'
const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:5173'

// Needs a real owner or staff account, passed through the environment so it is never written down.
export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD

/** The backend checks the origin on the auth routes; send the frontend's, like the browser would. */
const ORIGIN = { Origin: new URL(BASE_URL).origin }

/** A WIB calendar day, `offset` days from today, as YYYY-MM-DD. */
export function wibDay(offset: number): string {
  const wibNow = Date.now() + 7 * 3_600_000
  return new Date(wibNow + offset * 86_400_000).toISOString().slice(0, 10)
}

export type BookableSlot = { serviceId: string; serviceName: string; day: string }

/** A service and a WIB day with at least `minSlots` free start times (as the API returned them). */
export type OpenDay = BookableSlot & { slots: string[] }

/** The first service with `minSlots` free slots on one day in the next two weeks, or null. */
export async function findOpenDay(
  request: APIRequestContext,
  minSlots = 1,
): Promise<OpenDay | null> {
  const services = (await (await request.get(`${API_URL}/services`)).json()) as {
    data: { id: string; name: string }[]
  }
  for (const service of services.data) {
    for (let offset = 1; offset <= 14; offset += 1) {
      const day = wibDay(offset)
      const res = await request.get(`${API_URL}/availability`, {
        params: { service_id: service.id, date: day },
      })
      if (!res.ok()) continue
      const body = (await res.json()) as { data: { slots: { start_at: string }[] } }
      if (body.data.slots.length >= minSlots) {
        return {
          serviceId: service.id,
          serviceName: service.name,
          day,
          slots: body.data.slots.map((slot) => slot.start_at),
        }
      }
    }
  }
  return null
}

/** The first service with a free slot in the next two weeks, or null when the studio has none. */
export async function findBookableDay(request: APIRequestContext): Promise<BookableSlot | null> {
  return findOpenDay(request, 1)
}

/** HH.MM in WIB, the way the slot buttons label a start time. */
export function slotLabel(startAt: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(new Date(startAt))
    .replace(':', '.')
}

/** Signs in through the login page and waits for the dashboard. */
export async function signIn(page: Page): Promise<void> {
  await page.goto('/admin/login')
  await page.getByLabel('Email').fill(ADMIN_EMAIL ?? '')
  await page.getByLabel('Kata sandi', { exact: true }).fill(ADMIN_PASSWORD ?? '')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
}

export type TestBooking = {
  id: string
  booking_code: string
  status: string
  start_at: string
  artist: { id: string; name: string }
}

/** HH:MM in WIB, `plusMinutes` after `startAt`, for an `<input type="time">`. */
export function wibTimeInput(startAt: string, plusMinutes = 0): string {
  return slotLabel(
    new Date(new Date(startAt).getTime() + plusMinutes * 60_000).toISOString(),
  ).replace('.', ':')
}

/**
 * Setup and cleanup through the API, so a spec only drives the screens it is about. It signs in
 * once with its own session (its own cookie jar, separate from the browser's) and keeps the access
 * token for the rest of the test; the refresh token in the body is ignored.
 */
export class AdminApi {
  private constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  static async signIn(request: APIRequestContext): Promise<AdminApi> {
    const res = await request.post(`${API_URL}/auth/login`, {
      headers: ORIGIN,
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    expect(res.status(), 'admin sign-in for test setup').toBe(200)
    const body = (await res.json()) as { data: { access_token: string } }
    return new AdminApi(request, body.data.access_token)
  }

  private get headers() {
    return { Authorization: `Bearer ${this.token}` }
  }

  /** A customer booking, as if made online: status `pending`. Counts toward the booking rate limit. */
  async createOnlineBooking(
    serviceId: string,
    startAt: string,
    name: string,
  ): Promise<TestBooking> {
    const res = await this.request.post(`${API_URL}/bookings`, {
      headers: ORIGIN,
      data: {
        service_id: serviceId,
        start_at: startAt,
        customer_name: name,
        customer_phone: '081200000003',
      },
    })
    expect(res.status(), 'create online booking').toBe(201)
    return ((await res.json()) as { data: TestBooking }).data
  }

  /** A walk-in booking made by the admin: status `confirmed`. */
  async createManualBooking(
    serviceId: string,
    startAt: string,
    name: string,
  ): Promise<TestBooking> {
    const res = await this.request.post(`${API_URL}/admin/bookings`, {
      headers: this.headers,
      data: {
        service_id: serviceId,
        start_at: startAt,
        customer_name: name,
        customer_phone: '081200000004',
      },
    })
    expect(res.status(), 'create manual booking').toBe(201)
    return ((await res.json()) as { data: TestBooking }).data
  }

  async getBooking(id: string): Promise<TestBooking> {
    const res = await this.request.get(`${API_URL}/admin/bookings/${id}`, { headers: this.headers })
    expect(res.status()).toBe(200)
    return ((await res.json()) as { data: TestBooking }).data
  }

  /** Cancels a booking the test left active; one that is already final is left alone. */
  async cancelIfActive(id: string): Promise<void> {
    const booking = await this.getBooking(id)
    if (booking.status !== 'pending' && booking.status !== 'confirmed') return
    await this.request.patch(`${API_URL}/admin/bookings/${id}/status`, {
      headers: this.headers,
      data: { status: 'cancelled', reason: 'Dibersihkan oleh uji otomatis' },
    })
  }

  /** Removes every block whose reason is `reason`, so a failed run does not keep the studio closed. */
  async deleteBlocksWithReason(reason: string, day: string): Promise<void> {
    const res = await this.request.get(`${API_URL}/admin/blocked-slots`, {
      headers: this.headers,
      params: { date_from: day, date_to: day },
    })
    const body = (await res.json()) as { data: { id: string; reason: string | null }[] }
    for (const block of body.data.filter((item) => item.reason === reason)) {
      await this.request.delete(`${API_URL}/admin/blocked-slots/${block.id}`, {
        headers: this.headers,
      })
    }
  }
}
