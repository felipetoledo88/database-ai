import { AiProvider } from './ai-provider.interface';
import { ClaudeProvider } from './claude.provider';
import { OpenAiProvider } from './openai.provider';
import { AIProvider } from '../../projects/entities/project.entity';

export class ProviderFactory {
  static create(
    type: AIProvider,
    config: { anthropicApiKey?: string; openaiApiKey?: string },
  ): AiProvider {
    switch (type) {
      case 'claude':
        if (!config.anthropicApiKey) {
          throw new Error('ANTHROPIC_API_KEY nao configurada');
        }
        return new ClaudeProvider(config.anthropicApiKey);

      case 'openai':
        if (!config.openaiApiKey) {
          throw new Error('OPENAI_API_KEY nao configurada');
        }
        return new OpenAiProvider(config.openaiApiKey);

      default:
        throw new Error(`Provedor de IA nao suportado: ${type}`);
    }
  }
}
