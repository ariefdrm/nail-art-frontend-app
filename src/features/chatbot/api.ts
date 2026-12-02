import { api } from '@/lib/api/client'

import type { ChatbotAnswer } from '@/lib/api/types'

/** The backend waits up to 30 s for the AI service, so the browser waits a little longer. */
const CHATBOT_TIMEOUT_MS = 35_000

export async function askChatbot(question: string): Promise<ChatbotAnswer> {
  const res = await api.post<{ data: ChatbotAnswer }>(
    '/chatbot',
    { question },
    { timeout: CHATBOT_TIMEOUT_MS },
  )
  return res.data.data
}
