import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { renderWithRouter } from '@/test/render-with-router'
import { API, server } from '@/test/server'

import { ChatLogList } from './chat-log-list'

import type { ChatLogSearchParams } from './chat-log-list'

function log(id: string, over: Record<string, unknown> = {}) {
  return {
    id,
    question: 'Jam buka hari Minggu?',
    answer: 'Studio buka setiap hari pukul 10.00-19.00.',
    action: 'answer',
    source: 'gemini',
    response_ms: 820,
    created_at: '2026-12-05T14:30:00+07:00',
    ...over,
  }
}

function serveList(data: object[], meta: Partial<Record<string, number>> = {}) {
  const seen: URLSearchParams[] = []
  server.use(
    http.get(`${API}/admin/chatbot/logs`, ({ request }) => {
      seen.push(new URL(request.url).searchParams)
      return HttpResponse.json({
        data,
        meta: { page: 1, per_page: 20, total: data.length, total_pages: 1, ...meta },
      })
    }),
  )
  return seen
}

async function render(search: ChatLogSearchParams = {}, onSearchChange = vi.fn()) {
  await renderWithRouter(<ChatLogList search={search} onSearchChange={onSearchChange} />)
  return onSearchChange
}

describe('ChatLogList', () => {
  it('shows each question with its answer, action, source, time and response time', async () => {
    serveList([
      log('l1'),
      log('l2', {
        question: 'Mau pesan nail art',
        answer: 'Silakan pesan lewat halaman Pesan.',
        action: 'book',
        source: 'fallback',
        response_ms: 1500,
      }),
    ])
    await render()

    const list = await screen.findByRole('list', { name: 'Riwayat chatbot' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Jam buka hari Minggu?')
    expect(items[0]).toHaveTextContent('Studio buka setiap hari pukul 10.00-19.00.')
    expect(items[0]).toHaveTextContent('Menjawab info')
    expect(items[0]).toHaveTextContent('AI (Gemini)')
    expect(items[0]).toHaveTextContent('0,8 detik')
    expect(items[1]).toHaveTextContent('Arahkan ke pemesanan')
    expect(items[1]).toHaveTextContent('Jawaban cadangan')
    expect(items[1]).toHaveTextContent('1,5 detik')
  })

  it('sends the filters from the URL to the API', async () => {
    const seen = serveList([log('l1')])
    await render({
      cari: 'harga',
      aksi: 'book',
      sumber: 'fallback',
      dari: '2026-12-01',
      sampai: '2026-12-05',
      halaman: 2,
    })

    await screen.findByText('Jam buka hari Minggu?')
    expect(Object.fromEntries(seen.at(-1) ?? [])).toEqual({
      q: 'harga',
      action: 'book',
      source: 'fallback',
      date_from: '2026-12-01',
      date_to: '2026-12-05',
      page: '2',
      per_page: '20',
    })
  })

  it('changing a filter goes back to the first page', async () => {
    serveList([log('l1')])
    const onSearchChange = await render({ halaman: 3 })

    await userEvent.selectOptions(await screen.findByLabelText('Sumber jawaban'), 'gemini')
    expect(onSearchChange).toHaveBeenLastCalledWith({ sumber: 'gemini', halaman: undefined })
  })

  it('debounces the text search into the URL', async () => {
    serveList([log('l1')])
    const onSearchChange = await render()

    await userEvent.type(await screen.findByLabelText('Cari riwayat chatbot'), 'harga')
    await waitFor(() =>
      expect(onSearchChange).toHaveBeenLastCalledWith({ cari: 'harga', halaman: undefined }),
    )
  })

  it('flags a reversed date range instead of sending it', async () => {
    const seen = serveList([log('l1')])
    await render({ dari: '2026-12-05', sampai: '2026-12-01' })

    expect(
      await screen.findByText('Tanggal akhir tidak boleh sebelum tanggal awal'),
    ).toBeInTheDocument()
    expect(seen.at(-1)?.has('date_from')).toBe(false)
    expect(seen.at(-1)?.has('date_to')).toBe(false)
  })

  it('pages through the history', async () => {
    serveList([log('l1')], { page: 2, total: 41, total_pages: 3 })
    const onSearchChange = await render({ halaman: 2 })

    expect(await screen.findByText(/dari 41/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Berikutnya' }))
    expect(onSearchChange).toHaveBeenLastCalledWith({ halaman: 3 })
  })

  it('says when there is no history yet, and when nothing matches the filters', async () => {
    serveList([])
    await render()
    expect(await screen.findByText('Belum ada riwayat')).toBeInTheDocument()
  })

  it('says nothing matches when filtered, and offers to clear the filters', async () => {
    serveList([])
    const onSearchChange = await render({ aksi: 'unsure' })
    expect(await screen.findByText('Tidak ada yang cocok')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hapus semua filter' }))
    expect(onSearchChange).toHaveBeenLastCalledWith({})
  })

  it('shows an error with a retry when the API fails', async () => {
    server.use(
      http.get(`${API}/admin/chatbot/logs`, () =>
        HttpResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'x' } }, { status: 500 }),
      ),
    )
    await render()
    expect(await screen.findByRole('button', { name: /coba lagi/i })).toBeInTheDocument()
  })
})
