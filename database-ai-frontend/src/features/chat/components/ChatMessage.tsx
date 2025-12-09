import { User, Bot, Code } from 'lucide-react'
import { SQLResultTable } from './SQLResultTable'
import type { Message } from '@/@types'

interface ChatMessageProps {
  message: Message
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}

      <div className={`max-w-[80%] ${isUser ? 'order-first' : ''}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-primary-600 text-white rounded-tr-md'
              : 'bg-dark-800 text-dark-100 rounded-tl-md'
          }`}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {message.sqlQuery && (
          <div className="mt-3 rounded-lg bg-dark-900 border border-dark-700 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 bg-dark-800 border-b border-dark-700">
              <Code className="w-4 h-4 text-primary-400" />
              <span className="text-xs font-medium text-dark-300">SQL Query</span>
            </div>
            <pre className="p-3 text-sm text-dark-300 overflow-x-auto">
              <code>{message.sqlQuery}</code>
            </pre>
          </div>
        )}

        {message.sqlResult && (
          <div className="mt-3">
            <SQLResultTable result={message.sqlResult} />
          </div>
        )}

        <p className="text-xs text-dark-500 mt-1 px-1">
          {new Date(message.createdAt).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-dark-300" />
        </div>
      )}
    </div>
  )
}
