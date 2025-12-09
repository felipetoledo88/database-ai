import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui'
import { ProjectList, ProjectForm, useProjects } from '@/features/projects'

export function ProjectsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { projects, isLoading, createProject, deleteProject, isCreating } = useProjects()

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-100">Projetos</h1>
          <p className="text-dark-400 mt-1">
            Gerencie seus projetos e conexoes de banco de dados
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="w-4 h-4" />
          Novo Projeto
        </Button>
      </div>

      <ProjectList
        projects={projects}
        isLoading={isLoading}
        onDelete={deleteProject}
        onCreateClick={() => setIsFormOpen(true)}
      />

      <ProjectForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={createProject}
        isLoading={isCreating}
      />
    </div>
  )
}
