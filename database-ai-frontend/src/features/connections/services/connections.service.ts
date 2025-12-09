import { connectionsApi } from '@/services/api/api.client'
import type { Connection, DatabaseSchema } from '@/@types'
import type { CreateConnectionData, UpdateConnectionData, TestConnectionResult } from '../types/connection.types'

// O backend envolve respostas em { data: ... }
function extractData<T>(response: { data: { data: T } | T }): T {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data) {
    return (data as { data: T }).data
  }
  return data as T
}

export const connectionsService = {
  async getByProject(projectId: string): Promise<Connection> {
    const response = await connectionsApi.getByProject(projectId)
    return extractData<Connection>(response)
  },

  async create(projectId: string, data: CreateConnectionData): Promise<Connection> {
    const response = await connectionsApi.create(projectId, data)
    return extractData<Connection>(response)
  },

  async update(projectId: string, data: UpdateConnectionData): Promise<Connection> {
    const response = await connectionsApi.update(projectId, data)
    return extractData<Connection>(response)
  },

  async test(projectId: string): Promise<TestConnectionResult> {
    const response = await connectionsApi.test(projectId)
    return extractData<TestConnectionResult>(response)
  },

  async extractSchema(projectId: string): Promise<DatabaseSchema> {
    const response = await connectionsApi.extractSchema(projectId)
    return extractData<DatabaseSchema>(response)
  },
}
