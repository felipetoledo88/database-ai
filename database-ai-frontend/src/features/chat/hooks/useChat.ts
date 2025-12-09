import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chatService } from '../services/chat.service'
import { useChatStore } from '../store/chatStore'

export function useConversations(projectId: string) {
  const queryClient = useQueryClient()
  const { setConversations, addConversation, removeConversation } = useChatStore()

  const conversationsQuery = useQuery({
    queryKey: ['conversations', projectId],
    queryFn: async () => {
      const conversations = await chatService.getConversations(projectId)
      setConversations(conversations)
      return conversations
    },
    enabled: !!projectId,
  })

  const createMutation = useMutation({
    mutationFn: (title?: string) => chatService.createConversation(projectId, title),
    onSuccess: (conversation) => {
      addConversation(conversation)
      queryClient.invalidateQueries({ queryKey: ['conversations', projectId] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (conversationId: string) =>
      chatService.deleteConversation(projectId, conversationId),
    onSuccess: (_, conversationId) => {
      removeConversation(conversationId)
      queryClient.invalidateQueries({ queryKey: ['conversations', projectId] })
    },
  })

  return {
    conversations: conversationsQuery.data || [],
    isLoading: conversationsQuery.isLoading,
    createConversation: createMutation.mutateAsync,
    deleteConversation: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
  }
}

export function useMessages(projectId: string, conversationId: string) {
  const queryClient = useQueryClient()
  const { setMessages, addMessage, setSending } = useChatStore()

  const messagesQuery = useQuery({
    queryKey: ['messages', projectId, conversationId],
    queryFn: async () => {
      const messages = await chatService.getMessages(projectId, conversationId)
      setMessages(messages)
      return messages
    },
    enabled: !!projectId && !!conversationId,
  })

  const sendMutation = useMutation({
    mutationFn: (content: string) => {
      setSending(true)
      return chatService.sendMessage(projectId, conversationId, content)
    },
    onSuccess: (message) => {
      addMessage(message)
      queryClient.invalidateQueries({ queryKey: ['messages', projectId, conversationId] })
    },
    onSettled: () => {
      setSending(false)
    },
  })

  return {
    messages: messagesQuery.data || [],
    isLoading: messagesQuery.isLoading,
    sendMessage: sendMutation.mutateAsync,
    isSending: sendMutation.isPending,
  }
}
