import { useParams } from 'react-router-dom'
import { useProjectStore } from '@/features/projects/store/projectStore'

export function Header() {
  const { projectId } = useParams()
  const { currentProject } = useProjectStore()

  return (
    <header className="h-16 bg-dark-900 border-b border-dark-800 flex items-center justify-between px-6">
      <div>
        {projectId && currentProject ? (
          <div>
            <h1 className="text-lg font-semibold text-dark-100">{currentProject.name}</h1>
            <p className="text-sm text-dark-400">{currentProject.description}</p>
          </div>
        ) : (
          <h1 className="text-lg font-semibold text-dark-100">Database AI</h1>
        )}
      </div>

      <div className="flex items-center gap-4">
        {currentProject?.connection && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-sm text-dark-400">
              {currentProject.connection.type} conectado
            </span>
          </div>
        )}
      </div>
    </header>
  )
}
