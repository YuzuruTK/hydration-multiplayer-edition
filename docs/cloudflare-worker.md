# Cloudflare Worker

Frontend React e API são servidos pelo mesmo Worker; D1 guarda contas e dados de hidratação.

## Auth (padrão Thought Box)

- Cadastro público com e-mail e senha.
- Hash PBKDF2-HMAC-SHA-256 com 100.000 iterações e salt aleatório de 16 bytes, armazenado em `users.password_hash`.
- Login emite JWT HS256 com validade de 24 horas.
- API privada recebe `Authorization: Bearer <token>`.
- O secret de assinatura é configurado como Worker secret `JWT_SECRET`.
- Sem Cloudflare Access, Supabase ou tabela extra de sessão.
- Nesta versão não há confirmação de e-mail nem recuperação de senha; adicionar rate limit antes de escalar o cadastro público.

## Configuração

Worker: `hydration-multiplayer-edition`
D1: `hydratation-multiplayer-edition` (nome legado do recurso já provisionado no Cloudflare; mantido para preservar a conexão com o banco existente)
Binding D1: `DB`
Binding assets: `ASSETS`
Fuso: `America/Sao_Paulo`

Configure o secret:

```bash
npx wrangler secret put JWT_SECRET
```

## Desenvolvimento local

```bash
npm install
npm run build
npm run db:migrate:local
npm run dev:worker
```

Em outro terminal, `npm run dev`. O Vite encaminha `/api/*` ao Worker local.

## Migration remota e deploy

```bash
npm run db:migrate:remote
npm run build
npm run deploy
```

Execute a migration remota apenas quando estiver pronto para inicializar o D1 real.

## API

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/session`
- `POST /api/auth/logout`
- `GET/PATCH /api/me`
- `GET/POST /api/containers`
- `PATCH/DELETE /api/containers/:id`
- `GET /api/water/today`
- `GET /api/water/history?from=YYYY-MM-DD&to=YYYY-MM-DD` (até 90 dias, datas locais de São Paulo)
- `POST /api/water`
- `PATCH /api/water/:id` (altera o horário do registro)
- `DELETE /api/water/:id`
- `GET /api/ranking?period=day|week|month`

A interface oficial consome as rotas de autenticação, perfil, recipientes, consumo diário e ranking. O `localStorage` é reservado aos dados locais da demonstração.

A rota de ranking retorna os 100 primeiros participantes em `entries` e a posição global do usuário autenticado em `currentUser`, mesmo quando ele está fora dos 100 primeiros. A ordenação usa consumo decrescente, nome sem distinção de maiúsculas/minúsculas e ID como desempate.

## Histórico de hidratação

A rota `GET /api/water/history` exige sessão autenticada e retorna apenas os registros do próprio usuário. Ela consulta a tabela `water_logs` existente e não exige uma migration nova. Os parâmetros `from` e `to` são inclusivos, usam o formato `YYYY-MM-DD` e são interpretados em `America/Sao_Paulo`. O limite é de 90 dias por consulta.

A resposta inclui totais e médias do intervalo, dias com meta alcançada, melhor dia, agregado diário (incluindo datas sem consumo) e os registros detalhados. O cálculo histórico de metas usa a meta diária atual, pois o banco ainda não mantém snapshots da meta para cada dia.

## Diagnóstico do D1 remoto

Antes de testar o cadastro em produção, confira se a migration inicial foi aplicada ao banco remoto:

```bash
npx wrangler d1 migrations list hydratation-multiplayer-edition --remote
```

Caso `0001_initial_schema.sql` esteja pendente, aplique as migrations:

```bash
npx wrangler d1 migrations apply hydratation-multiplayer-edition --remote
```

A rota de cadastro agora retorna um erro explícito quando detectar tabelas ou colunas ausentes, e os logs do Worker registram a mensagem interna do D1 para facilitar a investigação de outras falhas.


## Perfil da conta

- `GET /api/me` retorna os dados do usuário autenticado.
- `PATCH /api/me` atualiza nome, peso, altura e meta diária.
- O endpoint valida nome (1–60 caracteres), peso (30–250 kg), altura (100–250 cm) e meta (300–6000 ml).
- A atualização é restrita ao usuário da sessão e não exige migration.
- O e-mail permanece somente leitura nesta versão; alteração de e-mail e senha não fazem parte do gerenciamento de perfil atual.
