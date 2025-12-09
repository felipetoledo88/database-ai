import { useState } from 'react'
import { Button, Input, TextArea, Select, Modal } from '@/components/ui'
import type { AIProvider } from '@/@types'
import type { CreateProjectData } from '../types/project.types'

interface ProjectFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreateProjectData) => Promise<void>
  isLoading?: boolean
}

export function ProjectForm({ isOpen, onClose, onSubmit, isLoading }: ProjectFormProps) {
  const [formData, setFormData] = useState<CreateProjectData>({
    name: '',
    description: '',
    aiProvider: 'claude',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
    setFormData({ name: '', description: '', aiProvider: 'claude' })
    onClose()
  }

  const aiProviderOptions = [
    { value: 'claude', label: 'Claude (Anthropic)' },
    { value: 'openai', label: 'GPT (OpenAI)' },
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Novo Projeto"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="project-form" isLoading={isLoading}>
            Criar Projeto
          </Button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nome do Projeto"
          placeholder="Ex: Sistema de Vendas"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />

        <TextArea
          label="Descricao"
          placeholder="Descreva brevemente o proposito deste projeto..."
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />

        <Select
          label="Provedor de IA"
          options={aiProviderOptions}
          value={formData.aiProvider}
          onChange={(e) => setFormData({ ...formData, aiProvider: e.target.value as AIProvider })}
        />
      </form>
    </Modal>
  )
}
