export type AIProvider = 'claude' | 'openai'

export type DatabaseType = 'postgresql' | 'mysql' | 'sqlite'

export type PermissionLevel = 'readonly' | 'full'

export type MessageRole = 'user' | 'assistant'

export interface Project {
  id: string
  name: string
  description: string
  aiProvider: AIProvider
  createdAt: string
  updatedAt: string
  connection?: Connection
}

export interface Connection {
  id: string
  projectId: string
  type: DatabaseType
  host: string
  port: number
  username: string
  database: string
  schema?: DatabaseSchema
  permissionLevel: PermissionLevel
  createdAt: string
  updatedAt: string
}

export interface DatabaseSchema {
  tables: TableSchema[]
}

export interface TableSchema {
  name: string
  columns: ColumnSchema[]
}

export interface ColumnSchema {
  name: string
  type: string
  nullable: boolean
  primaryKey: boolean
  foreignKey?: {
    table: string
    column: string
  }
}

export interface Conversation {
  id: string
  projectId: string
  title: string
  createdAt: string
  messages?: Message[]
}

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  sqlQuery?: string
  sqlResult?: SQLResult
  createdAt: string
}

export interface SQLResult {
  columns: string[]
  rows: Record<string, unknown>[]
  rowCount: number
  executionTime: number
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface ApiError {
  message: string
  statusCode: number
  error?: string
}
