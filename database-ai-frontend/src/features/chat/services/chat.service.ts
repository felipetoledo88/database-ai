import { conversationsApi, chatApi } from '@/services/api/api.client'
import type { Conversation, Message } from '@/@types'

// O backend envolve respostas em { data: ... }
function extractData<T>(response: { data: { data: T } | T }): T {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data) {
    return (data as { data: T }).data
  }
  return data as T
}

export const chatService = {
  async getConversations(projectId: string): Promise<Conversation[]> {
    const response = await conversationsApi.getByProject(projectId)
    return extractData<Conversation[]>(response)
  },

  async getConversation(projectId: string, conversationId: string): Promise<Conversation> {
    const response = await conversationsApi.getById(projectId, conversationId)
    return extractData<Conversation>(response)
  },

  async createConversation(projectId: string, title?: string): Promise<Conversation> {
    const response = await conversationsApi.create(projectId, title)
    return extractData<Conversation>(response)
  },

  async deleteConversation(projectId: string, conversationId: string): Promise<void> {
    await conversationsApi.delete(projectId, conversationId)
  },

  async getMessages(projectId: string, conversationId: string): Promise<Message[]> {
    const response = await chatApi.getMessages(projectId, conversationId)
    return extractData<Message[]>(response)
  },

  async sendMessage(projectId: string, conversationId: string, content: string): Promise<Message> {
    const response = await chatApi.sendMessage(projectId, conversationId, content)
    return extractData<Message>(response)
  },
}
