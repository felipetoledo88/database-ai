import { useState } from 'react'
import { ChevronDown, ChevronRight, Table as TableIcon, Key, Link } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui'
import type { DatabaseSchema, TableSchema } from '@/@types'

interface SchemaViewerProps {
  schema: DatabaseSchema
}

export function SchemaViewer({ schema }: SchemaViewerProps) {
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set())

  const toggleTable = (tableName: string) => {
    const newExpanded = new Set(expandedTables)
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName)
    } else {
      newExpanded.add(tableName)
    }
    setExpandedTables(newExpanded)
  }

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-dark-100">Schema do Banco</h3>
        <p className="text-sm text-dark-400">
          {schema.tables.length} tabela{schema.tables.length !== 1 ? 's' : ''} encontrada{schema.tables.length !== 1 ? 's' : ''}
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-dark-700">
          {schema.tables.map((table) => (
            <TableItem
              key={table.name}
              table={table}
              isExpanded={expandedTables.has(table.name)}
              onToggle={() => toggleTable(table.name)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface TableItemProps {
  table: TableSchema
  isExpanded: boolean
  onToggle: () => void
}

function TableItem({ table, isExpanded, onToggle }: TableItemProps) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-dark-800 transition-colors"
      >
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-dark-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-dark-400" />
        )}
        <TableIcon className="w-4 h-4 text-primary-400" />
        <span className="font-medium text-dark-200">{table.name}</span>
        <span className="text-xs text-dark-500">({table.columns.length} colunas)</span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-3 ml-11 space-y-1">
          {table.columns.map((column) => (
            <div key={column.name} className="flex items-center gap-2 text-sm py-1">
              {column.primaryKey && <Key className="w-3 h-3 text-yellow-500" />}
              {column.foreignKey && <Link className="w-3 h-3 text-blue-400" />}
              <span className="text-dark-300">{column.name}</span>
              <span className="text-dark-500">{column.type}</span>
              {column.nullable && <span className="text-xs text-dark-600">nullable</span>}
              {column.foreignKey && (
                <span className="text-xs text-blue-400">
                  FK: {column.foreignKey.table}.{column.foreignKey.column}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
