import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useProject } from '@/features/projects'
import { ChatContainer, ConversationList, useConversations, useMessages } from '@/features/chat'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

export function ChatPage() {
  const { projectId, conversationId } = useParams<{ projectId: string; conversationId?: string }>()
  const navigate = useNavigate()

  const { data: project, isLoading: isLoadingProject } = useProject(projectId!)
  const {
    conversations,
    isLoading: isLoadingConversations,
    createConversation,
    deleteConversation,
    isCreating,
  } = useConversations(projectId!)

  const {
    messages,
    isLoading: isLoadingMessages,
    sendMessage,
    isSending,
  } = useMessages(projectId!, conversationId || '')

  const handleCreateConversation = async () => {
    const conversation = await createConversation()
    navigate(`/projects/${projectId}/chat/${conversation.id}`)
  }

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id)
    if (conversationId === id) {
      navigate(`/projects/${projectId}/chat`)
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!conversationId) {
      const conversation = await createConversation()
      navigate(`/projects/${projectId}/chat/${conversation.id}`)
      // Nota: a mensagem sera enviada depois que a navegacao acontecer
      // Pode ser melhorado com um state para enviar apos navegacao
    } else {
      await sendMessage(content)
    }
  }

  // Auto-seleciona primeira conversa se nenhuma selecionada
  useEffect(() => {
    if (!conversationId && conversations.length > 0 && !isLoadingConversations) {
      navigate(`/projects/${projectId}/chat/${conversations[0].id}`, { replace: true })
    }
  }, [conversations, conversationId, projectId, navigate, isLoadingConversations])

  if (isLoadingProject) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner text="Carregando projeto..." />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-6 bg-dark-950">
      <ConversationList
        conversations={conversations}
        onCreateNew={handleCreateConversation}
        onDelete={handleDeleteConversation}
        isCreating={isCreating}
      />

      <div className="flex-1">
        <ChatContainer
          messages={messages}
          isLoading={isLoadingMessages && !!conversationId}
          isSending={isSending}
          onSendMessage={handleSendMessage}
          hasConnection={!!project?.connection}
        />
      </div>
    </div>
  )
}
