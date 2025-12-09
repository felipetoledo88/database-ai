import { Link, useLocation, useParams } from 'react-router-dom'
import { Database, FolderOpen, MessageSquare, Settings, Plus } from 'lucide-react'
import { Button } from '@/components/ui'

export function Sidebar() {
  const location = useLocation()
  const { projectId } = useParams()

  const isActive = (path: string) => location.pathname.startsWith(path)

  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-dark-800">
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
          <Database className="w-5 h-5 text-white" />
        </div>
        <span className="font-semibold text-lg text-dark-100">Database AI</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <Link to="/projects">
          <div
            className={`
              flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
              ${isActive('/projects') && !projectId ? 'bg-primary-600/10 text-primary-400' : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'}
            `}
          >
            <FolderOpen className="w-5 h-5" />
            <span className="font-medium">Projetos</span>
          </div>
        </Link>

        {projectId && (
          <>
            <div className="pt-4 pb-2">
              <span className="px-3 text-xs font-semibold text-dark-500 uppercase tracking-wider">
                Projeto Atual
              </span>
            </div>

            <Link to={`/projects/${projectId}/chat`}>
              <div
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                  ${isActive(`/projects/${projectId}/chat`) ? 'bg-primary-600/10 text-primary-400' : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'}
                `}
              >
                <MessageSquare className="w-5 h-5" />
                <span className="font-medium">Chat</span>
              </div>
            </Link>

            <Link to={`/projects/${projectId}/settings`}>
              <div
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                  ${isActive(`/projects/${projectId}/settings`) ? 'bg-primary-600/10 text-primary-400' : 'text-dark-300 hover:bg-dark-800 hover:text-dark-100'}
                `}
              >
                <Settings className="w-5 h-5" />
                <span className="font-medium">Configuracoes</span>
              </div>
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-dark-800">
        <Link to="/projects">
          <Button variant="secondary" className="w-full">
            <Plus className="w-4 h-4" />
            Novo Projeto
          </Button>
        </Link>
      </div>
    </aside>
  )
}
