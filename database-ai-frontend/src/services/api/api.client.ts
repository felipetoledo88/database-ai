import { api } from './axios.config'
import type {
  Project,
  Connection,
  Conversation,
  Message,
  DatabaseSchema
} from '@/@types'

// Projects API
export const projectsApi = {
  getAll: () => api.get<Project[]>('/projects'),
  getById: (id: string) => api.get<Project>(`/projects/${id}`),
  create: (data: Partial<Project>) => api.post<Project>('/projects', data),
  update: (id: string, data: Partial<Project>) => api.patch<Project>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
}

// Connections API
export const connectionsApi = {
  getByProject: (projectId: string) => api.get<Connection>(`/projects/${projectId}/connection`),
  create: (projectId: string, data: Partial<Connection>) =>
    api.post<Connection>(`/projects/${projectId}/connection`, data),
  update: (projectId: string, data: Partial<Connection>) =>
    api.patch<Connection>(`/projects/${projectId}/connection`, data),
  test: (projectId: string) =>
    api.post<{ success: boolean; message: string }>(`/projects/${projectId}/connection/test`),
  extractSchema: (projectId: string) =>
    api.post<DatabaseSchema>(`/projects/${projectId}/connection/schema`),
}

// Conversations API
export const conversationsApi = {
  getByProject: (projectId: string) =>
    api.get<Conversation[]>(`/projects/${projectId}/conversations`),
  getById: (projectId: string, conversationId: string) =>
    api.get<Conversation>(`/projects/${projectId}/conversations/${conversationId}`),
  create: (projectId: string, title?: string) =>
    api.post<Conversation>(`/projects/${projectId}/conversations`, { title }),
  delete: (projectId: string, conversationId: string) =>
    api.delete(`/projects/${projectId}/conversations/${conversationId}`),
}

// Chat API
export const chatApi = {
  sendMessage: (projectId: string, conversationId: string, content: string) =>
    api.post<Message>(`/projects/${projectId}/conversations/${conversationId}/messages`, { content }),
  getMessages: (projectId: string, conversationId: string) =>
    api.get<Message[]>(`/projects/${projectId}/conversations/${conversationId}/messages`),
}
