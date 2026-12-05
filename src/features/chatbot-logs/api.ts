import { api } from '@/lib/api/client'

import type { ChatLog, ChatbotAction, ChatbotSource, Paginated } from '@/lib/api/types'

export type ListChatLogsParams = {
  date_from?: string | undefined
  date_to?: string | undefined
  action?: ChatbotAction | undefined
  source?: ChatbotSource | undefined
  q?: string | undefined
  page?: number | undefined
  per_page?: number | undefined
}

/** Owner only; staff get 403. */
export async function listChatLogs(params: ListChatLogsParams): Promise<Paginated<ChatLog>> {
  const res = await api.get<Paginated<ChatLog>>('/admin/chatbot/logs', { params })
  return res.data
}
