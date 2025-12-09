import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { connectionsService } from '../services/connections.service'
import type { CreateConnectionData, UpdateConnectionData } from '../types/connection.types'

export function useConnection(projectId: string) {
  const queryClient = useQueryClient()

  const connectionQuery = useQuery({
    queryKey: ['connections', projectId],
    queryFn: () => connectionsService.getByProject(projectId),
    enabled: !!projectId,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateConnectionData) =>
      connectionsService.create(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', projectId] })
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] })
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: UpdateConnectionData) =>
      connectionsService.update(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', projectId] })
    },
  })

  const testMutation = useMutation({
    mutationFn: () => connectionsService.test(projectId),
  })

  const extractSchemaMutation = useMutation({
    mutationFn: () => connectionsService.extractSchema(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', projectId] })
    },
  })

  return {
    connection: connectionQuery.data,
    isLoading: connectionQuery.isLoading,
    error: connectionQuery.error,
    createConnection: createMutation.mutateAsync,
    updateConnection: updateMutation.mutateAsync,
    testConnection: testMutation.mutateAsync,
    extractSchema: extractSchemaMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isTesting: testMutation.isPending,
    isExtracting: extractSchemaMutation.isPending,
    testResult: testMutation.data,
  }
}
