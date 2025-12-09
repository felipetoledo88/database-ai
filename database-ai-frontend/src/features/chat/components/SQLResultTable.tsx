import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui'
import type { SQLResult } from '@/@types'

interface SQLResultTableProps {
  result: SQLResult
}

export function SQLResultTable({ result }: SQLResultTableProps) {
  if (result.rows.length === 0) {
    return (
      <div className="rounded-lg bg-dark-800 border border-dark-700 p-4 text-center">
        <p className="text-sm text-dark-400">Nenhum resultado encontrado</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-dark-800 border border-dark-700 overflow-hidden">
      <div className="px-3 py-2 bg-dark-900 border-b border-dark-700 flex items-center justify-between">
        <span className="text-xs font-medium text-dark-300">Resultado</span>
        <span className="text-xs text-dark-500">
          {result.rowCount} linha{result.rowCount !== 1 ? 's' : ''} em {result.executionTime}ms
        </span>
      </div>
      <div className="max-h-64 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {result.columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.rows.map((row, index) => (
              <TableRow key={index}>
                {result.columns.map((column) => (
                  <TableCell key={column}>
                    {formatValue(row[column])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) {
    return 'NULL'
  }
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}
