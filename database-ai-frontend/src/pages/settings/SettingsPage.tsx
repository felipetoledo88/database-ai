import { useParams } from 'react-router-dom'
import { useProject } from '@/features/projects'
import { ConnectionForm, SchemaViewer, useConnection } from '@/features/connections'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

export function SettingsPage() {
  const { projectId } = useParams<{ projectId: string }>()

  const { data: project, isLoading: isLoadingProject } = useProject(projectId!)
  const {
    connection,
    isLoading: isLoadingConnection,
    createConnection,
    updateConnection,
    testConnection,
    extractSchema,
    isCreating,
    isUpdating,
    isTesting,
    isExtracting,
    testResult,
  } = useConnection(projectId!)

  const handleSubmit = async (data: Parameters<typeof createConnection>[0]) => {
    if (connection) {
      await updateConnection(data)
    } else {
      await createConnection(data)
    }
  }

  if (isLoadingProject || isLoadingConnection) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Carregando configuracoes..." />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-100">Configuracoes</h1>
        <p className="text-dark-400 mt-1">
          Configure a conexao do banco de dados para o projeto {project?.name}
        </p>
      </div>

      <ConnectionForm
        onSubmit={handleSubmit}
        onTest={testConnection}
        onExtractSchema={extractSchema}
        isSubmitting={isCreating || isUpdating}
        isTesting={isTesting}
        isExtracting={isExtracting}
        testResult={testResult}
        initialData={connection || undefined}
        hasExistingConnection={!!connection}
      />

      {connection?.schema && <SchemaViewer schema={connection.schema} />}
    </div>
  )
}
