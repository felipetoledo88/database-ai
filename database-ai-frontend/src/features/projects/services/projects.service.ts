import { projectsApi } from '@/services/api/api.client'
import type { Project } from '@/@types'
import type { CreateProjectData, UpdateProjectData } from '../types/project.types'

// O backend envolve respostas em { data: ... }
function extractData<T>(response: { data: { data: T } | T }): T {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data) {
    return (data as { data: T }).data
  }
  return data as T
}

export const projectsService = {
  async getAll(): Promise<Project[]> {
    const response = await projectsApi.getAll()
    return extractData<Project[]>(response)
  },

  async getById(id: string): Promise<Project> {
    const response = await projectsApi.getById(id)
    return extractData<Project>(response)
  },

  async create(data: CreateProjectData): Promise<Project> {
    const response = await projectsApi.create(data)
    return extractData<Project>(response)
  },

  async update(id: string, data: UpdateProjectData): Promise<Project> {
    const response = await projectsApi.update(id, data)
    return extractData<Project>(response)
  },

  async delete(id: string): Promise<void> {
    await projectsApi.delete(id)
  },
}
