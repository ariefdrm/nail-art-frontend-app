import { expect, test } from '@playwright/test'

import { API_URL } from './support'

// A customer asks the assistant on the website, then the owner finds that question in
// /admin/chatbot with the phone number masked. Needs the AI service running behind the backend
// and an OWNER account (staff cannot open the page):
//   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... bun --bun run test:e2e e2e/chatbot-history.spec.ts
// Each run leaves one answered question in chat_logs of the database it runs against.
const email = process.env.E2E_ADMIN_EMAIL
const password = process.env.E2E_ADMIN_PASSWORD

const PHONE = '0812 3456 7890'

test.describe('chatbot history', () => {
  test.skip(
    !email || !password,
    'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (an owner) to run the chatbot history spec.',
  )

  test('a question asked on the website shows up for the owner, phone number masked', async ({
    page,
  }) => {
    // A token no other run uses, so the search finds exactly this question.
    const token = `uji${Date.now().toString(36)}`
    const question = `Jam buka hari Sabtu? (${token}) WA saya ${PHONE}`

    // 1. The customer asks through the floating assistant. Asked from /cek-booking: at phone width
    // the home page overflows sideways and its hero covers the button (see basics.spec.ts).
    await page.goto('/cek-booking')
    await page.getByRole('button', { name: 'Tanya asisten' }).click()
    await page.getByLabel('Pertanyaan Anda').fill(question)
    const replied = page.waitForResponse(
      (res) => res.url() === `${API_URL}/chatbot` && res.request().method() === 'POST',
    )
    await page.getByRole('button', { name: 'Kirim' }).click()
    const reply = await replied
    test.skip(reply.status() === 503, 'The AI service is not reachable from the backend.')
    expect(reply.status()).toBe(200)
    const { data: answer } = (await reply.json()) as {
      data: { answer: string; source: 'gemini' | 'fallback' }
    }
    await expect(page.getByText('Asisten sedang mengetik...')).toBeHidden()

    // 2. The owner signs in and opens the history.
    await page.goto('/admin/login')
    await page.getByLabel('Email').fill(email ?? '')
    await page.getByLabel('Kata sandi', { exact: true }).fill(password ?? '')
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

    await page.goto('/admin/chatbot')
    await expect(page.getByRole('heading', { name: 'Riwayat chatbot' })).toBeVisible()

    // 3. Searching for the token finds exactly that question, stored without the phone number.
    await page.getByLabel('Cari riwayat chatbot').fill(token)
    await expect(page).toHaveURL(new RegExp(`cari=${token}`))
    const list = page.getByRole('list', { name: 'Riwayat chatbot' })
    const items = list.getByRole('listitem')
    await expect(items).toHaveCount(1)
    await expect(items.first()).toContainText(
      `Jam buka hari Sabtu? (${token}) WA saya [nomor disamarkan]`,
    )
    await expect(items.first()).not.toContainText(PHONE)
    await expect(items.first()).toContainText(answer.answer.slice(0, 40))
    await expect(items.first()).toContainText(
      answer.source === 'gemini' ? 'AI (Gemini)' : 'Jawaban cadangan',
    )
    await expect(page.getByText('dari 1', { exact: false })).toBeVisible()

    // 4. A filter that excludes it empties the list; clearing the filters brings the history back.
    await page
      .getByLabel('Sumber jawaban')
      .selectOption(answer.source === 'gemini' ? 'fallback' : 'gemini')
    await expect(page.getByText('Tidak ada yang cocok')).toBeVisible()

    await page.getByRole('button', { name: 'Hapus semua filter' }).click()
    await expect(page.getByLabel('Cari riwayat chatbot')).toHaveValue('')
    await expect(list.getByRole('listitem').first()).toBeVisible()
  })
})
