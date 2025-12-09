import Anthropic from '@anthropic-ai/sdk';
import {
  AiProvider,
  GenerateSqlRequest,
  GenerateSqlResponse,
  FormatResponseRequest,
} from './ai-provider.interface';
import { buildSystemPrompt, buildResponsePrompt } from '../prompts/sql-generator.prompt';

export class ClaudeProvider implements AiProvider {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async generateSql(request: GenerateSqlRequest): Promise<GenerateSqlResponse> {
    const systemPrompt = buildSystemPrompt(request.schema, request.databaseType);

    const messages: Anthropic.MessageParam[] = [];

    // Adicionar historico de conversa se existir
    if (request.conversationHistory) {
      for (const msg of request.conversationHistory) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    // Adicionar pergunta atual
    messages.push({
      role: 'user',
      content: request.question,
    });

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Resposta inesperada da API');
    }

    try {
      // Tentar extrair JSON da resposta
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          sql: parsed.sql || null,
          explanation: parsed.explanation || 'Consulta gerada com sucesso',
        };
      }
    } catch {
      // Se nao conseguir parsear, retornar como explicacao
    }

    return {
      sql: null,
      explanation: content.text,
    };
  }

  async formatResponse(request: FormatResponseRequest): Promise<string> {
    const systemPrompt = buildResponsePrompt();

    const userMessage = `Pergunta original: ${request.question}

SQL executado: ${request.sql}

Resultado (${request.result.rowCount} linhas):
${JSON.stringify(request.result.rows.slice(0, 20), null, 2)}
${request.result.rowCount > 20 ? `\n... e mais ${request.result.rowCount - 20} linhas` : ''}

Por favor, formate uma resposta clara e amigavel baseada nesses dados.`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Resposta inesperada da API');
    }

    return content.text;
  }
}
