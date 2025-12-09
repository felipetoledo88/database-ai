import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectsService } from '../services/projects.service'
import { useProjectStore } from '../store/projectStore'
import type { CreateProjectData, UpdateProjectData } from '../types/project.types'

export function useProjects() {
  const queryClient = useQueryClient()
  const { setProjects, addProject, updateProject, removeProject } = useProjectStore()

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const projects = await projectsService.getAll()
      setProjects(projects)
      return projects
    },
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateProjectData) => projectsService.create(data),
    onSuccess: (project) => {
      addProject(project)
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectData }) =>
      projectsService.update(id, data),
    onSuccess: (project) => {
      updateProject(project.id, project)
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectsService.delete(id),
    onSuccess: (_, id) => {
      removeProject(id)
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  return {
    projects: projectsQuery.data || [],
    isLoading: projectsQuery.isLoading,
    error: projectsQuery.error,
    createProject: createMutation.mutateAsync,
    updateProject: updateMutation.mutateAsync,
    deleteProject: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}

export function useProject(projectId: string) {
  const { setCurrentProject } = useProjectStore()

  return useQuery({
    queryKey: ['projects', projectId],
    queryFn: async () => {
      const project = await projectsService.getById(projectId)
      setCurrentProject(project)
      return project
    },
    enabled: !!projectId,
  })
}
