import { BaseConnector, ConnectorConfig } from './base.connector';
import { PostgresConnector } from './postgres.connector';
import { MySqlConnector } from './mysql.connector';
import { SqliteConnector } from './sqlite.connector';
import { DatabaseType } from '../entities/connection.entity';

export class ConnectorFactory {
  static create(type: DatabaseType, config: ConnectorConfig): BaseConnector {
    switch (type) {
      case 'postgresql':
        return new PostgresConnector(config);
      case 'mysql':
        return new MySqlConnector(config);
      case 'sqlite':
        return new SqliteConnector(config);
      default:
        throw new Error(`Tipo de banco de dados nao suportado: ${type}`);
    }
  }
}
