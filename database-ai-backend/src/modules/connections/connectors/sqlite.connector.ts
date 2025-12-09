import Database from 'better-sqlite3';
import { BaseConnector, ConnectorConfig, QueryResult } from './base.connector';
import { DatabaseSchema, TableSchema, ColumnSchema } from '../entities/connection.entity';

export class SqliteConnector extends BaseConnector {
  private db: Database.Database | null = null;

  constructor(config: ConnectorConfig) {
    super(config);
  }

  async connect(): Promise<void> {
    this.db = new Database(this.config.database, { readonly: false });
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.connect();
      this.db!.prepare('SELECT 1').get();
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
      const tablesStmt = this.db!.prepare(`
        SELECT name as table_name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `);
      const tablesRows = tablesStmt.all() as { table_name: string }[];

      const tables: TableSchema[] = [];

      for (const row of tablesRows) {
        const tableName = row.table_name;

        // Buscar colunas usando PRAGMA
        const columnsStmt = this.db!.prepare(`PRAGMA table_info("${tableName}")`);
        const columnsRows = columnsStmt.all() as {
          name: string;
          type: string;
          notnull: number;
          pk: number;
        }[];

        // Buscar foreign keys
        const fkStmt = this.db!.prepare(`PRAGMA foreign_key_list("${tableName}")`);
        const fkRows = fkStmt.all() as {
          from: string;
          table: string;
          to: string;
        }[];

        const fkMap = new Map<string, { table: string; column: string }>();
        for (const fk of fkRows) {
          fkMap.set(fk.from, { table: fk.table, column: fk.to });
        }

        const columns: ColumnSchema[] = columnsRows.map((col) => ({
          name: col.name,
          type: col.type || 'TEXT',
          nullable: col.notnull === 0,
          primaryKey: col.pk === 1,
          foreignKey: fkMap.get(col.name),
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

      // Verificar se e uma query SELECT
      const isSelect = sql.trim().toUpperCase().startsWith('SELECT');

      let rows: Record<string, unknown>[] = [];
      let columns: string[] = [];

      if (isSelect) {
        const stmt = this.db!.prepare(sql);
        rows = stmt.all() as Record<string, unknown>[];
        columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      } else {
        const result = this.db!.prepare(sql).run();
        rows = [{ changes: result.changes, lastInsertRowid: result.lastInsertRowid }];
        columns = ['changes', 'lastInsertRowid'];
      }

      const executionTime = Date.now() - startTime;

      return {
        columns,
        rows,
        rowCount: rows.length,
        executionTime,
      };
    } finally {
      await this.disconnect();
    }
  }
}
