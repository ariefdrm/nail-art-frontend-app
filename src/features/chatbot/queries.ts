import { useMutation } from '@tanstack/react-query'

import { askChatbot } from './api'

export function useAskChatbotMutation() {
  return useMutation({ mutationFn: askChatbot })
}
