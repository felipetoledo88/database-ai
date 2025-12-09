import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Connection, DatabaseSchema } from './entities/connection.entity';
import { CreateConnectionDto } from './dto/create-connection.dto';
import { ConnectorFactory } from './connectors/connector.factory';
import { EncryptionUtil } from '../../common/utils/encryption.util';
import { QueryResult } from './connectors/base.connector';

@Injectable()
export class ConnectionsService {
  private encryptionKey: string;

  constructor(
    @InjectRepository(Connection)
    private readonly connectionRepository: Repository<Connection>,
    private readonly configService: ConfigService,
  ) {
    this.encryptionKey = this.configService.get<string>(
      'ENCRYPTION_KEY',
      'default-encryption-key-change-me',
    );
  }

  async findByProject(projectId: string): Promise<Connection | null> {
    const connection = await this.connectionRepository.findOne({
      where: { projectId },
    });

    if (connection) {
      return this.decryptConnection(connection);
    }

    return null;
  }

  async create(projectId: string, dto: CreateConnectionDto): Promise<Connection> {
    // Verificar se ja existe conexao para o projeto
    const existing = await this.connectionRepository.findOne({
      where: { projectId },
    });

    if (existing) {
      throw new BadRequestException('Projeto ja possui uma conexao configurada');
    }

    const encryptedConnection = this.encryptConnection({
      ...dto,
      projectId,
    });

    const connection = this.connectionRepository.create(encryptedConnection);
    const saved = await this.connectionRepository.save(connection);

    return this.decryptConnection(saved);
  }

  async update(projectId: string, dto: Partial<CreateConnectionDto>): Promise<Connection> {
    const connection = await this.connectionRepository.findOne({
      where: { projectId },
    });

    if (!connection) {
      throw new NotFoundException('Conexao nao encontrada');
    }

    const decrypted = this.decryptConnection(connection);
    const updated = { ...decrypted, ...dto };
    const encrypted = this.encryptConnection(updated);

    Object.assign(connection, encrypted);
    const saved = await this.connectionRepository.save(connection);

    return this.decryptConnection(saved);
  }

  async testConnection(projectId: string): Promise<{ success: boolean; message: string }> {
    const connection = await this.findByProject(projectId);

    if (!connection) {
      throw new NotFoundException('Conexao nao encontrada');
    }

    const connector = ConnectorFactory.create(connection.type, {
      host: connection.host,
      port: connection.port,
      username: connection.username,
      password: connection.password,
      database: connection.database,
    });

    try {
      const success = await connector.testConnection();
      return {
        success,
        message: success
          ? 'Conexao estabelecida com sucesso!'
          : 'Falha ao conectar ao banco de dados',
      };
    } catch (error) {
      return {
        success: false,
        message: `Erro ao conectar: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
      };
    }
  }

  async extractSchema(projectId: string): Promise<DatabaseSchema> {
    const connection = await this.findByProject(projectId);

    if (!connection) {
      throw new NotFoundException('Conexao nao encontrada');
    }

    const connector = ConnectorFactory.create(connection.type, {
      host: connection.host,
      port: connection.port,
      username: connection.username,
      password: connection.password,
      database: connection.database,
    });

    try {
      const schema = await connector.extractSchema();

      // Salvar schema na conexao
      await this.connectionRepository.update(
        { projectId },
        { schema },
      );

      return schema;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao extrair schema: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
      );
    }
  }

  async executeQuery(projectId: string, sql: string): Promise<QueryResult> {
    const connection = await this.findByProject(projectId);

    if (!connection) {
      throw new NotFoundException('Conexao nao encontrada');
    }

    const connector = ConnectorFactory.create(connection.type, {
      host: connection.host,
      port: connection.port,
      username: connection.username,
      password: connection.password,
      database: connection.database,
    });

    return connector.executeQuery(sql);
  }

  private encryptConnection(data: Partial<Connection> & { password?: string }): Partial<Connection> {
    const result: Partial<Connection> = { ...data };

    if (data.password) {
      result.password = EncryptionUtil.encrypt(data.password, this.encryptionKey);
    }
    if (data.username) {
      result.username = EncryptionUtil.encrypt(data.username, this.encryptionKey);
    }
    if (data.host) {
      result.host = EncryptionUtil.encrypt(data.host, this.encryptionKey);
    }

    return result;
  }

  private decryptConnection(connection: Connection): Connection {
    const result = { ...connection };

    try {
      if (connection.password) {
        result.password = EncryptionUtil.decrypt(connection.password, this.encryptionKey);
      }
      if (connection.username) {
        result.username = EncryptionUtil.decrypt(connection.username, this.encryptionKey);
      }
      if (connection.host) {
        result.host = EncryptionUtil.decrypt(connection.host, this.encryptionKey);
      }
    } catch {
      // Se falhar a descriptografia, retorna os valores originais
    }

    return result;
  }
}
