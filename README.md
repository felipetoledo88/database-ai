# Database AI

Sistema de chat com IA para consultar bancos de dados usando linguagem natural.

## Estrutura do Projeto

```
database-ai/
├── database-ai-frontend/   # React + Vite + Tailwind
└── database-ai-backend/    # NestJS + TypeORM
```

## Funcionalidades

- Criar projetos e configurar conexoes com bancos de dados
- Suporte a PostgreSQL, MySQL e SQLite
- Integracao com Claude (Anthropic) e GPT (OpenAI)
- Chat em linguagem natural que gera e executa queries SQL
- Extracao automatica de schema do banco
- Configuracao de permissoes (somente leitura ou acesso completo)
- Historico de conversas

## Pre-requisitos

- Node.js 18+
- PostgreSQL (para o banco interno)
- Chave de API do Anthropic (Claude) e/ou OpenAI

## Configuracao

### Backend

```bash
cd database-ai-backend

# Instalar dependencias
npm install

# Configurar variaveis de ambiente
cp .env.example .env
# Edite o .env com suas configuracoes

# Rodar em desenvolvimento
npm run start:dev
```

### Frontend

```bash
cd database-ai-frontend

# Instalar dependencias
npm install

# Configurar variaveis de ambiente
cp .env.example .env

# Rodar em desenvolvimento
npm run dev
```

## Variaveis de Ambiente

### Backend (.env)

```env
PORT=3000
NODE_ENV=development

# Banco de dados interno
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=database_ai

# Provedores de IA
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# Seguranca
ENCRYPTION_KEY=sua-chave-de-32-caracteres
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3000
```

## Uso

1. Acesse http://localhost:5173
2. Crie um novo projeto
3. Configure a conexao com seu banco de dados
4. Teste a conexao e extraia o schema
5. Inicie uma conversa e faca perguntas sobre seus dados

### Exemplos de perguntas:

- "Qual o faturamento total do mes passado?"
- "Quais sao os 10 clientes com maior volume de compras?"
- "Mostre a media de vendas por vendedor"
- "Liste os produtos com estoque abaixo de 10 unidades"

## Arquitetura

### Frontend

- **React 18** com TypeScript
- **Vite** para build
- **Tailwind CSS** para estilizacao
- **Zustand** para gerenciamento de estado
- **React Query** para cache de dados
- **React Router** para navegacao

### Backend

- **NestJS** framework
- **TypeORM** para ORM
- **PostgreSQL** para dados internos
- Conectores para PostgreSQL, MySQL e SQLite
- Integracao com APIs de IA (Claude e OpenAI)

## Seguranca

- Credenciais de banco criptografadas com AES-256
- Validacao de SQL para prevenir operacoes perigosas
- Modo somente leitura por padrao
- Sanitizacao de todas as entradas

## Licenca

MIT
