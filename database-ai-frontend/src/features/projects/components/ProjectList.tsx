import { FolderOpen } from 'lucide-react'
import { ProjectCard } from './ProjectCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Button } from '@/components/ui'
import type { Project } from '@/@types'

interface ProjectListProps {
  projects: Project[]
  isLoading: boolean
  onDelete: (id: string) => void
  onCreateClick: () => void
}

export function ProjectList({ projects, isLoading, onDelete, onCreateClick }: ProjectListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner text="Carregando projetos..." />
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Nenhum projeto encontrado"
        description="Crie seu primeiro projeto para comecar a consultar seus bancos de dados com IA."
        action={
          <Button onClick={onCreateClick}>
            Criar Projeto
          </Button>
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onDelete={onDelete} />
      ))}
    </div>
  )
}
