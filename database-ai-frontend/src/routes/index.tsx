import { Routes, Route, Navigate } from 'react-router-dom'
import { ProjectsPage } from '@/pages/projects/ProjectsPage'
import { ProjectDetailPage } from '@/pages/projects/ProjectDetailPage'
import { ChatPage } from '@/pages/chat/ChatPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/projects" replace />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
      <Route path="/projects/:projectId/chat" element={<ChatPage />} />
      <Route path="/projects/:projectId/chat/:conversationId" element={<ChatPage />} />
      <Route path="/projects/:projectId/settings" element={<SettingsPage />} />
    </Routes>
  )
}
