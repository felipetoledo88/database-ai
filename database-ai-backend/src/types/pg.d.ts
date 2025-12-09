declare module 'pg' {
  export interface PoolConfig {
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    database?: string;
    max?: number;
    idleTimeoutMillis?: number;
  }

  export interface QueryResult {
    rows: any[];
    fields?: { name: string }[];
    rowCount: number | null;
  }

  export class Pool {
    constructor(config?: PoolConfig);
    connect(): Promise<PoolClient>;
    query(sql: string, values?: any[]): Promise<QueryResult>;
    end(): Promise<void>;
  }

  export interface PoolClient {
    query(sql: string, values?: any[]): Promise<QueryResult>;
    release(): void;
  }
}
