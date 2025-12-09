import * as mysql from 'mysql2/promise';
import { BaseConnector, ConnectorConfig, QueryResult } from './base.connector';
import { DatabaseSchema, TableSchema, ColumnSchema } from '../entities/connection.entity';

export class MySqlConnector extends BaseConnector {
  private connection: mysql.Connection | null = null;

  constructor(config: ConnectorConfig) {
    super(config);
  }

  async connect(): Promise<void> {
    this.connection = await mysql.createConnection({
      host: this.config.host,
      port: this.config.port,
      user: this.config.username,
      password: this.config.password,
      database: this.config.database,
    });
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.end();
      this.connection = null;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.connect();
      await this.connection!.query('SELECT 1');
      return true;
    } catch {
      return false;
    } finally {
      await this.disconnect();
    }
  }

  async extractSchema(): Promise<DatabaseSchema> {
    await this.connect();

    try {
      // Buscar tabelas
      const [tablesRows] = await this.connection!.query<mysql.RowDataPacket[]>(`
        SELECT TABLE_NAME as table_name
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_TYPE = 'BASE TABLE'
        ORDER BY TABLE_NAME
      `);

      const tables: TableSchema[] = [];

      for (const row of tablesRows) {
        const tableName = row.table_name;

        // Buscar colunas
        const [columnsRows] = await this.connection!.query<mysql.RowDataPacket[]>(
          `
          SELECT
            c.COLUMN_NAME as column_name,
            c.DATA_TYPE as data_type,
            c.IS_NULLABLE as is_nullable,
            c.COLUMN_KEY as column_key,
            kcu.REFERENCED_TABLE_NAME as foreign_table_name,
            kcu.REFERENCED_COLUMN_NAME as foreign_column_name
          FROM INFORMATION_SCHEMA.COLUMNS c
          LEFT JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            ON c.TABLE_SCHEMA = kcu.TABLE_SCHEMA
            AND c.TABLE_NAME = kcu.TABLE_NAME
            AND c.COLUMN_NAME = kcu.COLUMN_NAME
            AND kcu.REFERENCED_TABLE_NAME IS NOT NULL
          WHERE c.TABLE_SCHEMA = DATABASE()
          AND c.TABLE_NAME = ?
          ORDER BY c.ORDINAL_POSITION
        `,
          [tableName],
        );

        const columns: ColumnSchema[] = columnsRows.map((col) => ({
          name: col.column_name,
          type: col.data_type,
          nullable: col.is_nullable === 'YES',
          primaryKey: col.column_key === 'PRI',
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
      await this.disconnect();
    }
  }

  async executeQuery(sql: string): Promise<QueryResult> {
    await this.connect();

    try {
      const startTime = Date.now();
      const [rows, fields] = await this.connection!.query<mysql.RowDataPacket[]>(sql);
      const executionTime = Date.now() - startTime;

      const columns = fields ? (fields as mysql.FieldPacket[]).map((f) => f.name) : [];

      return {
        columns,
        rows: rows as Record<string, unknown>[],
        rowCount: Array.isArray(rows) ? rows.length : 0,
        executionTime,
      };
    } finally {
      await this.disconnect();
    }
  }
}
