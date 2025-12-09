import { useState } from 'react'
import { CheckCircle, XCircle, Loader2, RefreshCw } from 'lucide-react'
import { Button, Input, Select, Card, CardHeader, CardContent } from '@/components/ui'
import type { DatabaseType, PermissionLevel } from '@/@types'
import type { CreateConnectionData, TestConnectionResult } from '../types/connection.types'

interface ConnectionFormProps {
  onSubmit: (data: CreateConnectionData) => Promise<void>
  onTest: () => Promise<TestConnectionResult>
  onExtractSchema: () => Promise<void>
  isSubmitting?: boolean
  isTesting?: boolean
  isExtracting?: boolean
  testResult?: TestConnectionResult
  initialData?: Partial<CreateConnectionData>
  hasExistingConnection?: boolean
}

export function ConnectionForm({
  onSubmit,
  onTest,
  onExtractSchema,
  isSubmitting,
  isTesting,
  isExtracting,
  testResult,
  initialData,
  hasExistingConnection,
}: ConnectionFormProps) {
  const [formData, setFormData] = useState<CreateConnectionData>({
    type: initialData?.type || 'postgresql',
    host: initialData?.host || 'localhost',
    port: initialData?.port || 5432,
    username: initialData?.username || '',
    password: initialData?.password || '',
    database: initialData?.database || '',
    permissionLevel: initialData?.permissionLevel || 'readonly',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  const handleTypeChange = (type: DatabaseType) => {
    const defaultPorts: Record<DatabaseType, number> = {
      postgresql: 5432,
      mysql: 3306,
      sqlite: 0,
    }
    setFormData({ ...formData, type, port: defaultPorts[type] })
  }

  const databaseTypeOptions = [
    { value: 'postgresql', label: 'PostgreSQL' },
    { value: 'mysql', label: 'MySQL / MariaDB' },
    { value: 'sqlite', label: 'SQLite' },
  ]

  const permissionOptions = [
    { value: 'readonly', label: 'Somente Leitura (SELECT)' },
    { value: 'full', label: 'Acesso Completo (SELECT, INSERT, UPDATE, DELETE)' },
  ]

  const isSqlite = formData.type === 'sqlite'

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-dark-100">Conexao do Banco de Dados</h3>
        <p className="text-sm text-dark-400">Configure a conexao com o banco que sera consultado pela IA.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Tipo de Banco"
              options={databaseTypeOptions}
              value={formData.type}
              onChange={(e) => handleTypeChange(e.target.value as DatabaseType)}
            />

            <Select
              label="Nivel de Permissao"
              options={permissionOptions}
              value={formData.permissionLevel}
              onChange={(e) => setFormData({ ...formData, permissionLevel: e.target.value as PermissionLevel })}
            />
          </div>

          {isSqlite ? (
            <Input
              label="Caminho do Arquivo"
              placeholder="/path/to/database.db"
              value={formData.database}
              onChange={(e) => setFormData({ ...formData, database: e.target.value })}
              required
            />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <Input
                    label="Host"
                    placeholder="localhost"
                    value={formData.host}
                    onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                    required
                  />
                </div>
                <Input
                  label="Porta"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Usuario"
                  placeholder="postgres"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                />
                <Input
                  label="Senha"
                  type="password"
                  placeholder="******"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>

              <Input
                label="Nome do Banco"
                placeholder="meu_banco"
                value={formData.database}
                onChange={(e) => setFormData({ ...formData, database: e.target.value })}
                required
              />
            </>
          )}

          {testResult && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${
                testResult.success ? 'bg-green-900/20 text-green-400' : 'bg-red-900/20 text-red-400'
              }`}
            >
              {testResult.success ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              <span className="text-sm">{testResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-dark-700">
            <div className="flex gap-2">
              {hasExistingConnection ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => onTest()}
                    isLoading={isTesting}
                  >
                    {isTesting ? 'Testando...' : 'Testar Conexao'}
                  </Button>
                  {testResult?.success && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => onExtractSchema()}
                      isLoading={isExtracting}
                    >
                      <RefreshCw className={`w-4 h-4 ${isExtracting ? 'animate-spin' : ''}`} />
                      Extrair Schema
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-sm text-dark-400">Salve a conexao primeiro para testar</p>
              )}
            </div>
            <Button type="submit" isLoading={isSubmitting}>
              {hasExistingConnection ? 'Atualizar Conexao' : 'Salvar Conexao'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
