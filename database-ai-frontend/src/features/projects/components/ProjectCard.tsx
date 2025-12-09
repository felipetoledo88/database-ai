import { useNavigate } from 'react-router-dom'
import { Database, MessageSquare, Settings, Trash2 } from 'lucide-react'
import { Card, CardContent, Button } from '@/components/ui'
import type { Project } from '@/@types'

interface ProjectCardProps {
  project: Project
  onDelete: (id: string) => void
}

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  const navigate = useNavigate()

  const aiProviderLabels = {
    claude: 'Claude',
    openai: 'OpenAI',
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
      onDelete(project.id)
    }
  }

  return (
    <Card
      variant="interactive"
      className="group"
      onClick={() => navigate(`/projects/${project.id}/chat`)}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-600/10 flex items-center justify-center">
              <Database className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-dark-100">{project.name}</h3>
              <p className="text-sm text-dark-400 line-clamp-1">{project.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              className="p-2"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/projects/${project.id}/chat`)
              }}
            >
              <MessageSquare className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-2"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/projects/${project.id}/settings`)
              }}
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:text-red-400"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-dark-500">IA:</span>
            <span className="text-dark-300">{aiProviderLabels[project.aiProvider]}</span>
          </div>
          {project.connection && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-dark-300">{project.connection.type}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
