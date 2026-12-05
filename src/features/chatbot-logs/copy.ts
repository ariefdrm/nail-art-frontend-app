import type { ChatbotAction, ChatbotSource } from '@/lib/api/types'

/** What the assistant offered next to its answer, in the owner's words. */
export const ACTION_LABEL: Record<ChatbotAction, string> = {
  answer: 'Menjawab info',
  book: 'Arahkan ke pemesanan',
  lookup: 'Arahkan ke cek booking',
  greeting: 'Sapaan',
  contact: 'Arahkan ke kontak studio',
  unsure: 'Asisten ragu',
}

export const SOURCE_LABEL: Record<ChatbotSource, string> = {
  gemini: 'AI (Gemini)',
  fallback: 'Jawaban cadangan',
}

export const CHATBOT_ACTIONS = Object.keys(ACTION_LABEL) as ChatbotAction[]
export const CHATBOT_SOURCES = Object.keys(SOURCE_LABEL) as ChatbotSource[]

/** "0,8 detik" */
export function formatResponseTime(ms: number): string {
  return `${(ms / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} detik`
}
