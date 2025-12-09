/* eslint-disable @typescript-eslint/no-explicit-any */
import { Pool, PoolClient } from 'pg';
import { BaseConnector, ConnectorConfig, QueryResult } from './base.connector';
import { DatabaseSchema, TableSchema, ColumnSchema } from '../entities/connection.entity';

export class PostgresConnector extends BaseConnector {
  private pool: Pool | null = null;

  constructor(config: ConnectorConfig) {
    super(config);
  }

  async connect(): Promise<void> {
    this.pool = new Pool({
      host: this.config.host,
      port: this.config.port,
      user: this.config.username,
      password: this.config.password,
      database: this.config.database,
      max: 5,
      idleTimeoutMillis: 30000,
    });
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }

  async testConnection(): Promise<boolean> {
    let client: PoolClient | null = null;
    try {
      await this.connect();
      client = await this.pool!.connect();
      await client.query('SELECT 1');
      return true;
    } catch {
      return false;
    } finally {
      if (client) client.release();
      await this.disconnect();
    }
  }

  async extractSchema(): Promise<DatabaseSchema> {
    await this.connect();
    const client = await this.pool!.connect();

    try {
      // Buscar tabelas
      const tablesResult = await client.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `);

      const tables: TableSchema[] = [];

      for (const row of tablesResult.rows) {
        const tableName = row.table_name;

        // Buscar colunas
        const columnsResult = await client.query(
          `
          SELECT
            c.column_name,
            c.data_type,
            c.is_nullable,
            CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END as is_primary_key,
            fk.foreign_table_name,
            fk.foreign_column_name
          FROM information_schema.columns c
          LEFT JOIN (
            SELECT kcu.column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu
              ON tc.constraint_name = kcu.constraint_name
            WHERE tc.constraint_type = 'PRIMARY KEY'
            AND tc.table_name = $1
          ) pk ON c.column_name = pk.column_name
          LEFT JOIN (
            SELECT
              kcu.column_name,
              ccu.table_name as foreign_table_name,
              ccu.column_name as foreign_column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu
              ON tc.constraint_name = kcu.constraint_name
            JOIN information_schema.constraint_column_usage ccu
              ON ccu.constraint_name = tc.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_name = $1
          ) fk ON c.column_name = fk.column_name
          WHERE c.table_name = $1
          ORDER BY c.ordinal_position
        `,
          [tableName],
        );

        const columns: ColumnSchema[] = columnsResult.rows.map((col: any) => ({
          name: col.column_name,
          type: col.data_type,
          nullable: col.is_nullable === 'YES',
          primaryKey: col.is_primary_key,
          foreignKey: col.foreign_table_name
            ? {
                table: col.foreign_table_name,
                column: col.foreign_column_name,
              }
            : undefined,
        }));

        tables.push({ name: tableName, columns });
      }

      return { tables };
    } finally {
      client.release();
      await this.disconnect();
    }
  }

  async executeQuery(sql: string): Promise<QueryResult> {
    await this.connect();
    const client = await this.pool!.connect();

    try {
      const startTime = Date.now();
      const result = await client.query(sql);
      const executionTime = Date.now() - startTime;

      const columns = result.fields?.map((f: any) => f.name) || [];
      const rows = result.rows || [];

      return {
        columns,
        rows,
        rowCount: result.rowCount || 0,
        executionTime,
      };
    } finally {
      client.release();
      await this.disconnect();
    }
  }
}
