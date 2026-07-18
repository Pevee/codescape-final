# CodeEscape AI

Escape room gamificado para aprender programação Python, com salas temáticas, assistente IA, sistema de rankings e progresso.

## Run & Operate

- Frontend: `pnpm --filter @workspace/codeescape run dev` (porta 19024)
- Backend Python: `bash artifacts/api-server/start_python.sh` (porta 8080)
- `pnpm run typecheck` — typecheck completo
- `pnpm --filter @workspace/api-spec run codegen` — regenerar hooks React e schemas Zod

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + shadcn/ui + wouter + TanStack Query
- Backend: **Python 3.11 + FastAPI + uvicorn**
- DB: PostgreSQL + SQLAlchemy ORM
- Auth: JWT com cookies httpOnly (python-jose + passlib/bcrypt)
- API codegen: Orval (contrato OpenAPI → hooks TypeScript)
- IA: OpenAI API (opcional - se OPENAI_API_KEY estiver definida, usa GPT; senão analisa código localmente)

## Where things live

- `lib/api-spec/openapi.yaml` — contrato OpenAPI (fonte da verdade)
- `lib/api-client-react/src/generated/` — hooks React Query gerados (não editar)
- `artifacts/codeescape/src/` — código do frontend React
- `artifacts/api-server/python_api/` — backend Python FastAPI
  - `main.py` — app FastAPI, CORS, roteadores
  - `models.py` — modelos SQLAlchemy (User, World, Room, Hint, etc.)
  - `database.py` — configuração do banco PostgreSQL
  - `auth.py` — JWT auth middleware
  - `seed.py` — dados iniciais (5 mundos, salas, conquistas)
  - `routers/` — rotas por domínio

## Architecture decisions

- Backend em Python (FastAPI) por requisito do projeto universitário
- OpenAPI-first: spec define o contrato, codegen gera hooks TS do lado do cliente
- JWT em cookies httpOnly (samesite=lax) para segurança sem estado no backend
- Execução de código Python do usuário via `subprocess` com timeout de 5s
- Seed automático no startup (verifica se já populado antes de inserir)

## Product

- 5 mundos temáticos: Laboratório Hacker, Estação Espacial, Floresta Robótica, Torre da Lógica, Cidade Sustentável
- Salas com desafios de código Python com validação de output
- Assistente IA que analisa erros (usa GPT-4o-mini se OPENAI_API_KEY configurada)
- Sistema de dicas progressivo (revela uma dica por vez)
- Ranking global por XP
- Perfil com conquistas, barra de progresso e estatísticas

## User preferences

- Comunicação em português do Brasil
- Backend obrigatoriamente em Python (FastAPI)

## Gotchas

- Ao adicionar novas rotas Python, reiniciar o workflow `artifacts/api-server: API Server`
- O seed só roda uma vez (verifica `World.count() > 0` antes de inserir)
- Para IA funcionar com GPT: configurar `OPENAI_API_KEY` nos secrets
- Código do usuário executa em subprocess com timeout de 5 segundos - cuidado com loops infinitos
- Após mudar o `openapi.yaml`, rodar codegen: `pnpm --filter @workspace/api-spec run codegen`

## Pointers

- Ver skill `pnpm-workspace` para estrutura do workspace e TypeScript
