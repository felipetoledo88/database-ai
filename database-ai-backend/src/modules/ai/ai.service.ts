import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ProviderFactory } from './providers/provider.factory';
import { AiProvider, GenerateSqlResponse } from './providers/ai-provider.interface';
import { AIProvider } from '../projects/entities/project.entity';
import { DatabaseSchema } from '../connections/entities/connection.entity';

@Injectable()
export class AiService {
  private anthropicApiKey: string;
  private openaiApiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.anthropicApiKey = this.configService.get<string>('ANTHROPIC_API_KEY', '');
    this.openaiApiKey = this.configService.get<string>('OPENAI_API_KEY', '');
  }

  getProvider(type: AIProvider): AiProvider {
    return ProviderFactory.create(type, {
      anthropicApiKey: this.anthropicApiKey,
      openaiApiKey: this.openaiApiKey,
    });
  }

  async generateSql(
    aiProvider: AIProvider,
    question: string,
    schema: DatabaseSchema,
    databaseType: string,
    conversationHistory?: { role: 'user' | 'assistant'; content: string }[],
  ): Promise<GenerateSqlResponse> {
    const provider = this.getProvider(aiProvider);

    return provider.generateSql({
      question,
      schema,
      databaseType,
      conversationHistory,
    });
  }

  async formatResponse(
    aiProvider: AIProvider,
    question: string,
    sql: string,
    result: {
      columns: string[];
      rows: Record<string, unknown>[];
      rowCount: number;
    },
  ): Promise<string> {
    const provider = this.getProvider(aiProvider);

    return provider.formatResponse({
      question,
      sql,
      result,
    });
  }
}
