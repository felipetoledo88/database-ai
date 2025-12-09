import type { AIProvider } from '@/@types'

export interface CreateProjectData {
  name: string
  description: string
  aiProvider: AIProvider
}

export interface UpdateProjectData {
  name?: string
  description?: string
  aiProvider?: AIProvider
}
