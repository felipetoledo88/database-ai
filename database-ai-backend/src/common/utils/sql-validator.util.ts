export type PermissionLevel = 'readonly' | 'full';

const DANGEROUS_KEYWORDS = [
  'DROP',
  'TRUNCATE',
  'ALTER',
  'CREATE',
  'GRANT',
  'REVOKE',
  'EXECUTE',
  'EXEC',
];

const WRITE_KEYWORDS = ['INSERT', 'UPDATE', 'DELETE'];

export class SqlValidatorUtil {
  static validate(sql: string, permissionLevel: PermissionLevel): ValidationResult {
    const normalizedSql = sql.toUpperCase().trim();

    // Verificar keywords perigosos (sempre bloqueados)
    for (const keyword of DANGEROUS_KEYWORDS) {
      if (this.containsKeyword(normalizedSql, keyword)) {
        return {
          isValid: false,
          error: `Operacao '${keyword}' nao e permitida por questoes de seguranca`,
        };
      }
    }

    // Se readonly, bloquear operacoes de escrita
    if (permissionLevel === 'readonly') {
      for (const keyword of WRITE_KEYWORDS) {
        if (this.containsKeyword(normalizedSql, keyword)) {
          return {
            isValid: false,
            error: `Operacao '${keyword}' nao e permitida. Este projeto esta configurado como somente leitura.`,
          };
        }
      }
    }

    // Verificar multiplas statements (potencial SQL injection)
    const statements = sql.split(';').filter((s) => s.trim().length > 0);
    if (statements.length > 1) {
      return {
        isValid: false,
        error: 'Multiplas statements SQL nao sao permitidas',
      };
    }

    return { isValid: true };
  }

  private static containsKeyword(sql: string, keyword: string): boolean {
    // Procura keyword como palavra isolada (nao parte de outra palavra)
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    return regex.test(sql);
  }

  static sanitize(sql: string): string {
    // Remove comentarios
    return sql
      .replace(/--.*$/gm, '') // Single line comments
      .replace(/\/\*[\s\S]*?\*\//g, '') // Multi-line comments
      .trim();
  }
}

interface ValidationResult {
  isValid: boolean;
  error?: string;
}
