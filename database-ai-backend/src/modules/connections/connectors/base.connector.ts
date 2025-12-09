import { DatabaseSchema } from '../entities/connection.entity';

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTime: number;
}

export interface ConnectorConfig {
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database: string;
}

export abstract class BaseConnector {
  protected config: ConnectorConfig;

  constructor(config: ConnectorConfig) {
    this.config = config;
  }

  abstract connect(): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract testConnection(): Promise<boolean>;
  abstract extractSchema(): Promise<DatabaseSchema>;
  abstract executeQuery(sql: string): Promise<QueryResult>;
}
