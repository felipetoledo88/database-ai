import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { ProjectsService } from '../projects/projects.service';
import { ConnectionsService } from '../connections/connections.service';
import { AiService } from '../ai/ai.service';
import { SqlValidatorUtil } from '../../common/utils/sql-validator.util';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    private readonly projectsService: ProjectsService,
    private readonly connectionsService: ConnectionsService,
    private readonly aiService: AiService,
  ) {}

  async findConversations(projectId: string): Promise<Conversation[]> {
    return this.conversationRepository.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
  }

  async findConversation(
    projectId: string,
    conversationId: string,
  ): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId, projectId },
      relations: ['messages'],
    });

    if (!conversation) {
      throw new NotFoundException('Conversa nao encontrada');
    }

    return conversation;
  }

  async createConversation(
    projectId: string,
    dto: CreateConversationDto,
  ): Promise<Conversation> {
    // Verificar se projeto existe
    await this.projectsService.findOne(projectId);

    const conversation = this.conversationRepository.create({
      projectId,
      title: dto.title || 'Nova conversa',
    });

    return this.conversationRepository.save(conversation);
  }

  async deleteConversation(projectId: string, conversationId: string): Promise<void> {
    const conversation = await this.findConversation(projectId, conversationId);
    await this.conversationRepository.remove(conversation);
  }

  async findMessages(projectId: string, conversationId: string): Promise<Message[]> {
    await this.findConversation(projectId, conversationId);

    return this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
  }

  async sendMessage(
    projectId: string,
    conversationId: string,
    dto: SendMessageDto,
  ): Promise<Message> {
    // Verificar conversa existe
    await this.findConversation(projectId, conversationId);

    // Buscar projeto e conexao
    const project = await this.projectsService.findOne(projectId);
    const connection = await this.connectionsService.findByProject(projectId);

    if (!connection) {
      throw new BadRequestException('Projeto nao possui conexao configurada');
    }

    if (!connection.schema) {
      throw new BadRequestException(
        'Schema do banco nao foi extraido. Execute a extracao de schema primeiro.',
      );
    }

    // Salvar mensagem do usuario
    const userMessage = this.messageRepository.create({
      conversationId,
      role: 'user',
      content: dto.content,
    });
    await this.messageRepository.save(userMessage);

    // Atualizar titulo da conversa se for a primeira mensagem
    const messageCount = await this.messageRepository.count({
      where: { conversationId },
    });
    if (messageCount === 1) {
      await this.conversationRepository.update(conversationId, {
        title: dto.content.substring(0, 50) + (dto.content.length > 50 ? '...' : ''),
      });
    }

    // Buscar historico de mensagens para contexto
    const previousMessages = await this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      take: 10, // Limitar historico
    });

    const conversationHistory = previousMessages
      .filter((m) => m.id !== userMessage.id)
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    try {
      // Gerar SQL usando IA
      const sqlResponse = await this.aiService.generateSql(
        project.aiProvider,
        dto.content,
        connection.schema,
        connection.type,
        conversationHistory,
      );

      let assistantContent = sqlResponse.explanation;
      let sqlQuery: string | undefined;
      let sqlResult: Message['sqlResult'] | undefined;

      if (sqlResponse.sql) {
        // Validar SQL
        const validation = SqlValidatorUtil.validate(
          sqlResponse.sql,
          connection.permissionLevel,
        );

        if (!validation.isValid) {
          assistantContent = `Nao foi possivel executar a consulta: ${validation.error}`;
        } else {
          // Executar SQL
          try {
            const result = await this.connectionsService.executeQuery(
              projectId,
              sqlResponse.sql,
            );

            sqlQuery = sqlResponse.sql;
            sqlResult = {
              columns: result.columns,
              rows: result.rows,
              rowCount: result.rowCount,
              executionTime: result.executionTime,
            };

            // Formatar resposta usando IA
            assistantContent = await this.aiService.formatResponse(
              project.aiProvider,
              dto.content,
              sqlResponse.sql,
              {
                columns: result.columns,
                rows: result.rows,
                rowCount: result.rowCount,
              },
            );
          } catch (error) {
            assistantContent = `Erro ao executar consulta: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
          }
        }
      }

      // Salvar resposta do assistente
      const assistantMessage = this.messageRepository.create({
        conversationId,
        role: 'assistant',
        content: assistantContent,
        sqlQuery,
        sqlResult,
      });

      return this.messageRepository.save(assistantMessage);
    } catch (error) {
      // Salvar mensagem de erro
      const errorMessage = this.messageRepository.create({
        conversationId,
        role: 'assistant',
        content: `Desculpe, ocorreu um erro ao processar sua mensagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
      });

      return this.messageRepository.save(errorMessage);
    }
  }
}
