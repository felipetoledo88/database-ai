import { useEffect, useRef } from 'react'
import { MessageSquare } from 'lucide-react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import type { Message } from '@/@types'

interface ChatContainerProps {
  messages: Message[]
  isLoading: boolean
  isSending: boolean
  onSendMessage: (message: string) => void
  hasConnection?: boolean
}

export function ChatContainer({
  messages,
  isLoading,
  isSending,
  onSendMessage,
  hasConnection,
}: ChatContainerProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner text="Carregando mensagens..." />
      </div>
    )
  }

  if (!hasConnection) {
    return (
      <div className="flex items-center justify-center h-full">
        <EmptyState
          icon={MessageSquare}
          title="Conexao nao configurada"
          description="Configure uma conexao com o banco de dados nas configuracoes do projeto para comecar a conversar."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <EmptyState
              icon={MessageSquare}
              title="Inicie uma conversa"
              description="Faca perguntas sobre seus dados em linguagem natural. A IA ira gerar consultas SQL e trazer os resultados."
            />
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl mx-auto">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isSending && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
                  <LoadingSpinner size="sm" />
                </div>
                <div className="bg-dark-800 rounded-2xl rounded-tl-md px-4 py-3">
                  <p className="text-dark-400">Pensando...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatInput
        onSend={onSendMessage}
        disabled={!hasConnection}
        isLoading={isSending}
        placeholder={
          hasConnection
            ? 'Pergunte algo sobre seus dados...'
            : 'Configure uma conexao para comecar'
        }
      />
    </div>
  )
}
