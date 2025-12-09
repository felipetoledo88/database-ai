import type { DatabaseType, PermissionLevel } from '@/@types'

export interface CreateConnectionData {
  type: DatabaseType
  host: string
  port: number
  username: string
  password: string
  database: string
  permissionLevel: PermissionLevel
}

export interface UpdateConnectionData {
  host?: string
  port?: number
  username?: string
  password?: string
  database?: string
  permissionLevel?: PermissionLevel
}

export interface TestConnectionResult {
  success: boolean
  message: string
}
