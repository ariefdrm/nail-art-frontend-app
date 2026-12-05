import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { NoAccess } from '@/components/common/no-access'
import { ChatLogList } from '@/features/chatbot-logs/components/chat-log-list'

const DAY = /^\d{4}-\d{2}-\d{2}$/

const searchSchema = z.object({
  cari: z.string().max(100).optional().catch(undefined),
  aksi: z
    .enum(['answer', 'book', 'lookup', 'greeting', 'contact', 'unsure'])
    .optional()
    .catch(undefined),
  sumber: z.enum(['gemini', 'fallback']).optional().catch(undefined),
  dari: z.string().regex(DAY).optional().catch(undefined),
  sampai: z.string().regex(DAY).optional().catch(undefined),
  halaman: z.number().int().min(1).optional().catch(undefined),
})

export const Route = createFileRoute('/admin/_app/chatbot')({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: 'Riwayat chatbot | Admin | The Nail Palace' }] }),
  component: ChatbotLogsPage,
  ssr: false,
})

function ChatbotLogsPage() {
  const { admin } = Route.useRouteContext()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  // Customers' questions are owner-only in the API (403 for staff).
  return admin.role === 'owner' ? (
    <ChatLogList search={search} onSearchChange={(next) => void navigate({ search: next })} />
  ) : (
    <NoAccess />
  )
}
