import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'

import { listChatLogs } from './api'

import type { ListChatLogsParams } from './api'

export const chatLogKeys = {
  all: ['chatbot-logs'] as const,
  list: (params: ListChatLogsParams) => [...chatLogKeys.all, 'list', params] as const,
}

export const chatLogListOptions = (params: ListChatLogsParams) =>
  queryOptions({
    queryKey: chatLogKeys.list(params),
    queryFn: () => listChatLogs(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })

export function useChatLogsQuery(params: ListChatLogsParams) {
  return useQuery(chatLogListOptions(params))
}
