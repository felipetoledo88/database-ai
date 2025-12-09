import OpenAI from 'openai';
import {
  AiProvider,
  GenerateSqlRequest,
  GenerateSqlResponse,
  FormatResponseRequest,
} from './ai-provider.interface';
import { buildSystemPrompt, buildResponsePrompt } from '../prompts/sql-generator.prompt';

export class OpenAiProvider implements AiProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateSql(request: GenerateSqlRequest): Promise<GenerateSqlResponse> {
    const systemPrompt = buildSystemPrompt(request.schema, request.databaseType);

    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
    ];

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

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 1024,
      temperature: 0.1,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Resposta vazia da API');
    }

    try {
      // Tentar extrair JSON da resposta
      const jsonMatch = content.match(/\{[\s\S]*\}/);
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
      explanation: content,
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

    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 1024,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Resposta vazia da API');
    }

    return content;
  }
}
