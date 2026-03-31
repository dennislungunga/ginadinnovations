import {
  fetchServerSentEvents,
  useChat,
  createChatClientOptions,
} from '@tanstack/ai-react'
import type { InferChatMessages } from '@tanstack/ai-react'

const defaultChatOptions = createChatClientOptions({
  connection: fetchServerSentEvents('/api/chat'),
})

export type ChatMessages = InferChatMessages<typeof defaultChatOptions>
export type ChatContext = 'home' | 'new-order' | 'track' | 'shops' | 'admin'

export const useAIChat = (context: ChatContext = 'home') => {
  const chatOptions = createChatClientOptions({
    connection: fetchServerSentEvents(`/api/chat?context=${context}`),
  })
  return useChat(chatOptions)
}
