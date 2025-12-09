import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button, Card, CardContent } from '@/components/ui'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useProject } from '@/features/projects'

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { data: project, isLoading, error } = useProject(projectId!)

  useEffect(() => {
    if (project) {
      // Redireciona para o chat se ja tem conexao
      if (project.connection) {
        navigate(`/projects/${projectId}/chat`)
      } else {
        // Redireciona para configuracoes se nao tem conexao
        navigate(`/projects/${projectId}/settings`)
      }
    }
  }, [project, projectId, navigate])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Carregando projeto..." />
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-dark-400">Projeto nao encontrado</p>
            <Button variant="secondary" className="mt-4" onClick={() => navigate('/projects')}>
              Voltar para Projetos
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardContent className="py-12 text-center">
          <LoadingSpinner text="Redirecionando..." />
        </CardContent>
      </Card>
    </div>
  )
}
