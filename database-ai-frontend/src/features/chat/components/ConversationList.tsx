import { useNavigate, useParams } from 'react-router-dom'
import { MessageSquare, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui'
import type { Conversation } from '@/@types'

interface ConversationListProps {
  conversations: Conversation[]
  onCreateNew: () => void
  onDelete: (id: string) => void
  isCreating?: boolean
}

export function ConversationList({
  conversations,
  onCreateNew,
  onDelete,
  isCreating,
}: ConversationListProps) {
  const navigate = useNavigate()
  const { projectId, conversationId } = useParams()

  return (
    <div className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col">
      <div className="p-4 border-b border-dark-800">
        <Button
          onClick={onCreateNew}
          isLoading={isCreating}
          className="w-full"
        >
          <Plus className="w-4 h-4" />
          Nova Conversa
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
              conversationId === conversation.id
                ? 'bg-primary-600/10 text-primary-400'
                : 'text-dark-300 hover:bg-dark-800'
            }`}
            onClick={() => navigate(`/projects/${projectId}/chat/${conversation.id}`)}
          >
            <MessageSquare className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 truncate text-sm">
              {conversation.title || 'Nova conversa'}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('Tem certeza que deseja excluir esta conversa?')) {
                  onDelete(conversation.id)
                }
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {conversations.length === 0 && (
          <p className="text-sm text-dark-500 text-center py-4">
            Nenhuma conversa ainda
          </p>
        )}
      </div>
    </div>
  )
}
