import { expect, test } from '@playwright/test'

import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  AdminApi,
  findOpenDay,
  signIn,
  slotLabel,
  wibTimeInput,
} from './support'

// The owner's working day, scenarios S-05 to S-08 from the PRD, against a real backend:
//   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... bun --bun run test:e2e
//
// Each test makes its own bookings in the next two weeks and cancels them at the end, even when it
// fails, so the database keeps a few cancelled bookings named "Uji Admin ..." and nothing active.
// The blocks it creates are removed again. These are about behavior, not layout, so they run on the
// desktop project only (it also halves what they leave behind and what they spend of the rate limits).

test.describe('admin flows', () => {
  test.skip(
    !ADMIN_EMAIL || !ADMIN_PASSWORD,
    'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run the admin specs.',
  )
  test.skip(({ isMobile }) => isMobile, 'Admin flows run on the desktop project only.')

  /** Bookings a test made, cancelled afterwards if the test left them active. */
  let cleanup: string[] = []
  let api: AdminApi | undefined

  test.beforeEach(async ({ request }) => {
    cleanup = []
    api = await AdminApi.signIn(request)
  })

  test.afterEach(async () => {
    for (const id of cleanup) await api?.cancelIfActive(id)
  })

  test('S-05: a new online booking offers only valid moves, then confirms', async ({
    page,
    request,
  }) => {
    const open = await findOpenDay(request, 1)
    test.skip(open === null, 'The studio has no free slot in the next 14 days.')
    if (!open || !api) return
    const [startAt] = open.slots
    if (!startAt) return

    const booking = await api.createOnlineBooking(open.serviceId, startAt, 'Uji Admin Konfirmasi')
    cleanup.push(booking.id)

    await signIn(page)
    await page.goto(`/admin/reservasi?id=${booking.id}`)
    const sheet = page.getByRole('dialog')
    await expect(sheet.getByText(booking.booking_code)).toBeVisible()
    await expect(sheet.getByText('Menunggu konfirmasi')).toBeVisible()

    // pending -> confirmed | cancelled; finishing or no-show is not offered yet.
    await expect(sheet.getByRole('button', { name: 'Konfirmasi' })).toBeEnabled()
    await expect(sheet.getByRole('button', { name: 'Jadwalkan ulang' })).toBeVisible()
    await expect(sheet.getByRole('button', { name: 'Batalkan', exact: true })).toBeVisible()
    await expect(sheet.getByRole('button', { name: 'Tandai selesai' })).toHaveCount(0)
    await expect(sheet.getByRole('button', { name: 'Tidak hadir' })).toHaveCount(0)

    // The reminder goes out by hand through WhatsApp, in a new tab.
    const whatsApp = sheet.getByRole('link', { name: /Hubungi via WhatsApp/ })
    await expect(whatsApp).toHaveAttribute('href', /^https:\/\/wa\.me\//)
    await expect(whatsApp).toHaveAttribute('target', '_blank')
    await expect(whatsApp).toHaveAttribute('rel', 'noopener noreferrer')

    await sheet.getByRole('button', { name: 'Konfirmasi' }).click()
    await expect(page.getByText('Reservasi dikonfirmasi')).toBeVisible()
    await expect(sheet.getByText('Terkonfirmasi')).toBeVisible()

    // confirmed -> completed | no_show | cancelled, but the first two wait for the start time.
    await expect(sheet.getByRole('button', { name: 'Konfirmasi' })).toHaveCount(0)
    await expect(sheet.getByRole('button', { name: 'Tandai selesai' })).toBeDisabled()
    await expect(sheet.getByRole('button', { name: 'Tidak hadir' })).toBeDisabled()
    await expect(sheet.getByText('Tersedia setelah jadwal dimulai.')).toBeVisible()

    expect((await api.getBooking(booking.id)).status).toBe('confirmed')
  })

  test('S-06 and S-07: a manual booking gets a note, a new time, and a cancel with a reason', async ({
    page,
    request,
  }) => {
    const open = await findOpenDay(request, 3)
    test.skip(open === null, 'No service has three free slots on one day in the next 14 days.')
    if (!open || !api) return
    const [startAt] = open.slots
    if (!startAt) return

    await signIn(page)
    await page.goto('/admin/reservasi')
    await page.getByRole('button', { name: 'Reservasi baru' }).click()

    const form = page.getByRole('dialog')
    await expect(form.getByRole('heading', { name: 'Reservasi baru' })).toBeVisible()
    await form.getByLabel('Layanan').selectOption(open.serviceId)
    await form.getByLabel('Tanggal').fill(open.day)
    await form.getByRole('button', { name: slotLabel(startAt), exact: true }).click()
    await form.getByLabel('Nama', { exact: true }).fill('Uji Admin Manual')
    await form.getByLabel('Nomor HP').fill('0812 0000 0005')
    await form.getByRole('button', { name: 'Buat reservasi' }).click()

    // The new booking's panel opens in its place, already confirmed and marked as made by the admin.
    await expect(page.getByText(/^Reservasi NP-\d{8}-[A-Z0-9]{4} dibuat$/)).toBeVisible()
    await expect(page).toHaveURL(/[?&]id=[0-9a-f-]{36}/)
    await expect(page.getByRole('heading', { name: 'Reservasi baru' })).toHaveCount(0)
    const id = new URL(page.url()).searchParams.get('id') ?? ''
    cleanup.push(id)

    const sheet = page.getByRole('dialog')
    await expect(sheet.getByText('Terkonfirmasi')).toBeVisible()
    await expect(sheet.getByText(/^Admin, dibuat /)).toBeVisible()

    // Admin note.
    await sheet.getByLabel('Catatan admin').fill('Pelanggan datang langsung.')
    await sheet.getByRole('button', { name: 'Simpan catatan' }).click()
    await expect(page.getByText('Catatan disimpan')).toBeVisible()
    await expect(sheet.getByLabel('Catatan admin')).toHaveValue('Pelanggan datang langsung.')

    // Reschedule to another free time on the same day, same artist.
    const before = slotLabel(startAt)
    await sheet.getByRole('button', { name: 'Jadwalkan ulang' }).click()
    const reschedule = sheet.getByRole('form', { name: 'Jadwalkan ulang' })
    await expect(reschedule.getByLabel('Tanggal')).toHaveValue(open.day)
    const times = reschedule.getByRole('button', { name: /^\d{2}\.\d{2}$/ })
    await expect(times.first()).toBeVisible()
    const labels = await times.allTextContents()
    const after = labels.find((label) => label.trim() !== before)?.trim()
    expect(after, 'another free time for the same artist on that day').toBeDefined()
    await reschedule.getByRole('button', { name: after, exact: true }).click()
    await reschedule.getByRole('button', { name: 'Simpan jadwal baru' }).click()
    await expect(page.getByText('Jadwal reservasi diperbarui')).toBeVisible()
    await expect(sheet.getByText(new RegExp(`, ${after?.replace('.', '\\.')} - `))).toBeVisible()

    // Cancelling needs a reason, then the booking is final.
    await sheet.getByRole('button', { name: 'Batalkan', exact: true }).click()
    const confirm = page.getByRole('alertdialog')
    const cancel = confirm.getByRole('button', { name: 'Batalkan reservasi' })
    await expect(cancel).toBeDisabled()
    await confirm.getByLabel('Alasan pembatalan').fill('Pelanggan berhalangan.')
    await cancel.click()

    await expect(page.getByText('Reservasi dibatalkan')).toBeVisible()
    await expect(sheet.getByText('Dibatalkan', { exact: true })).toBeVisible()
    await expect(sheet.getByText('Pelanggan berhalangan.')).toBeVisible()
    await expect(sheet.getByText('Status ini sudah final dan tidak dapat diubah.')).toBeVisible()
  })

  test('S-08: blocking time with a booking shows it first, then blocks on purpose', async ({
    page,
    request,
  }) => {
    const open = await findOpenDay(request, 1)
    test.skip(open === null, 'The studio has no free slot in the next 14 days.')
    if (!open || !api) return
    const [startAt] = open.slots
    if (!startAt) return

    const booking = await api.createManualBooking(open.serviceId, startAt, 'Uji Admin Blokir')
    cleanup.push(booking.id)
    // Unique per run, so cleanup removes only this test's block.
    const reason = `Uji otomatis ${Date.now()}`

    try {
      await signIn(page)
      await page.goto('/admin/jadwal?tab=blokir')
      // The first "Blokir waktu" button is the section switch above; the second opens the form.
      await page.getByRole('button', { name: 'Blokir waktu' }).last().click()

      // Only this booking's artist, for 30 minutes from its start: nobody else's booking is touched.
      const form = page.getByRole('dialog')
      await form.getByLabel('Yang diblokir').selectOption({ label: `Hanya ${booking.artist.name}` })
      // Start and end each have a "Tanggal" and a "Jam" field, in that order.
      const [startDate, endDate] = await form.getByLabel('Tanggal').all()
      const [startTime, endTime] = await form.getByLabel('Jam').all()
      await startDate?.fill(open.day)
      await startTime?.fill(wibTimeInput(startAt))
      await endDate?.fill(open.day)
      await endTime?.fill(wibTimeInput(startAt, 30))
      await form.getByLabel('Alasan (opsional)').fill(reason)
      await form.getByRole('button', { name: 'Blokir waktu' }).click()

      // The check runs first and lists the booking with a WhatsApp link; nothing is blocked yet.
      const conflicts = page.getByRole('alertdialog')
      await expect(conflicts.getByText('Ada 1 reservasi pada waktu ini')).toBeVisible()
      await expect(conflicts.getByText(booking.booking_code)).toBeVisible()
      await expect(
        conflicts.getByRole('link', { name: /Hubungi Uji Admin Blokir/ }),
      ).toHaveAttribute('href', /^https:\/\/wa\.me\//)

      await conflicts.getByRole('button', { name: 'Tetap blokir' }).click()
      await expect(form.getByText('Waktu berhasil diblokir.')).toBeVisible()
      await expect(form.getByText('1 reservasi terdampak', { exact: false })).toBeVisible()
      await expect(form.getByText(booking.booking_code)).toBeVisible()
      await form.getByRole('button', { name: 'Selesai' }).click()

      // The booking is kept, and flagged as clashing with the block.
      await page.goto(`/admin/reservasi?id=${booking.id}`)
      const sheet = page.getByRole('dialog')
      await expect(sheet.getByText('Bentrok jadwal')).toBeVisible()
      await expect(sheet.getByText('Terkonfirmasi')).toBeVisible()

      // Removing the block from the list.
      await page.goto('/admin/jadwal?tab=blokir')
      await page
        .getByRole('listitem')
        .filter({ hasText: reason })
        .getByRole('button', { name: /^Hapus blokir/ })
        .click()
      await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus blokir' }).click()
      await expect(page.getByText('Blokir dihapus. Waktunya bisa dipesan lagi.')).toBeVisible()
      await expect(page.getByRole('listitem').filter({ hasText: reason })).toHaveCount(0)
    } finally {
      await api.deleteBlocksWithReason(reason, open.day)
    }
  })
})
