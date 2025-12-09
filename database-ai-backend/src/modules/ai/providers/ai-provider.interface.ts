import { DatabaseSchema } from '../../connections/entities/connection.entity';

export interface GenerateSqlRequest {
  question: string;
  schema: DatabaseSchema;
  databaseType: string;
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
}

export interface GenerateSqlResponse {
  sql: string | null;
  explanation: string;
}

export interface FormatResponseRequest {
  question: string;
  sql: string;
  result: {
    columns: string[];
    rows: Record<string, unknown>[];
    rowCount: number;
  };
}

export interface AiProvider {
  generateSql(request: GenerateSqlRequest): Promise<GenerateSqlResponse>;
  formatResponse(request: FormatResponseRequest): Promise<string>;
}
