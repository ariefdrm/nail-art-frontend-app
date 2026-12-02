import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithRouter } from '@/test/render-with-router'
import { API, server } from '@/test/server'

import { ChatWidget } from './chat-widget'

type Body = { question: string }

function serveAnswer(reply: Record<string, unknown>, seen: Body[] = []) {
  server.use(
    http.post(`${API}/chatbot`, async ({ request }) => {
      seen.push((await request.json()) as Body)
      return HttpResponse.json({
        data: {
          answer: 'Manicure Basic Rp60.000 (1 jam).',
          action: 'answer',
          source: 'gemini',
          ...reply,
        },
      })
    }),
  )
  return seen
}

async function openAssistant(user: ReturnType<typeof userEvent.setup>) {
  await renderWithRouter(<ChatWidget />)
  await user.click(screen.getByRole('button', { name: 'Tanya asisten' }))
  return screen.findByLabelText('Pertanyaan Anda')
}

describe('ChatWidget', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('sends a typed question and shows the answer', async () => {
    const seen = serveAnswer({})
    const user = userEvent.setup()
    const input = await openAssistant(user)

    await user.type(input, '  Berapa harga   Manicure Basic? ')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(await screen.findByText('Manicure Basic Rp60.000 (1 jam).')).toBeInTheDocument()
    expect(seen).toEqual([{ question: 'Berapa harga Manicure Basic?' }])
    expect(screen.queryByText(/Mode terbatas/)).not.toBeInTheDocument()
  })

  it('sends an example question with one click', async () => {
    const seen = serveAnswer({})
    const user = userEvent.setup()
    await openAssistant(user)

    await user.click(screen.getByRole('button', { name: 'Jam buka studio kapan?' }))

    await waitFor(() => expect(seen).toEqual([{ question: 'Jam buka studio kapan?' }]))
    expect(await screen.findByText('Manicure Basic Rp60.000 (1 jam).')).toBeInTheDocument()
  })

  it('marks a fixed fallback answer as limited mode', async () => {
    serveAnswer({ source: 'fallback' })
    const user = userEvent.setup()
    const input = await openAssistant(user)

    await user.type(input, 'Halo')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(await screen.findByText('Mode terbatas: jawaban standar.')).toBeInTheDocument()
  })

  it('offers the booking and lookup pages when the answer points there', async () => {
    serveAnswer({ action: 'book' })
    const user = userEvent.setup()
    const input = await openAssistant(user)
    await user.type(input, 'Mau pesan')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))
    expect(await screen.findByRole('link', { name: 'Pesan sekarang' })).toHaveAttribute(
      'href',
      '/pesan',
    )

    serveAnswer({ action: 'lookup' })
    await user.type(screen.getByLabelText('Pertanyaan Anda'), 'Cek pesanan')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))
    expect(await screen.findByRole('link', { name: 'Cek booking' })).toHaveAttribute(
      'href',
      '/cek-booking',
    )
  })

  it('links only http(s) addresses and never renders HTML from the answer', async () => {
    serveAnswer({
      answer:
        'Lihat https://www.instagram.com/thenailpalace____/ <img src=x onerror=alert(1)> javascript:alert(1)',
    })
    const user = userEvent.setup()
    const input = await openAssistant(user)
    await user.type(input, 'Instagram?')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    const link = await screen.findByRole('link', { name: /instagram\.com/ })
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(document.querySelector('img')).toBeNull()
    expect(
      screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('javascript')),
    ).toEqual([])
  })

  it('does not send an empty question', async () => {
    const seen = serveAnswer({})
    const user = userEvent.setup()
    await openAssistant(user)

    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(await screen.findByText('Tulis pertanyaan Anda dulu.')).toBeInTheDocument()
    expect(seen).toEqual([])
  })

  it('does not send a question over 500 characters', async () => {
    const seen = serveAnswer({})
    const user = userEvent.setup()
    const input = await openAssistant(user)

    await user.click(input)
    await user.paste('a'.repeat(501))
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(await screen.findByText(/terlalu panjang/)).toBeInTheDocument()
    expect(seen).toEqual([])
  })

  it('says the assistant is unavailable on 503 and keeps the booking links', async () => {
    server.use(
      http.post(`${API}/chatbot`, () =>
        HttpResponse.json(
          { error: { code: 'CHATBOT_UNAVAILABLE', message: 'Asisten sedang tidak tersedia.' } },
          { status: 503 },
        ),
      ),
    )
    const user = userEvent.setup()
    const input = await openAssistant(user)
    await user.type(input, 'Halo')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Asisten sedang tidak tersedia.')
    expect(screen.getByRole('link', { name: 'Pesan sekarang' })).toHaveAttribute('href', '/pesan')
    expect(screen.getByRole('link', { name: 'Cek booking' })).toHaveAttribute(
      'href',
      '/cek-booking',
    )
  })

  it('shows the wait time on 429', async () => {
    server.use(
      http.post(`${API}/chatbot`, () =>
        HttpResponse.json(
          { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan' } },
          { status: 429, headers: { 'Retry-After': '120' } },
        ),
      ),
    )
    const user = userEvent.setup()
    const input = await openAssistant(user)
    await user.type(input, 'Halo')
    await user.click(screen.getByRole('button', { name: 'Kirim' }))

    expect(
      await screen.findByText('Terlalu banyak permintaan. Coba lagi dalam 120 detik.'),
    ).toBeInTheDocument()
  })
})
