# Cloudflare Worker

Frontend React e API são servidos pelo mesmo Worker; D1 guarda contas e dados de hidratação.

## Autenticação e segurança

- Cadastro público com e-mail e senha.
- Hash PBKDF2-HMAC-SHA-256 com 100.000 iterações e salt aleatório de 16 bytes, armazenado em `users.password_hash`.
- Login emite JWT HS256 com validade de 24 horas.
- O JWT valida assinatura, algoritmo, tipo, usuário, emissão e expiração; tokens com claims inválidos ou validade acima de 24 horas são rejeitados.
- API privada recebe `Authorization: Bearer <token>`.
- O secret de assinatura é configurado como Worker secret `JWT_SECRET` e deve conter pelo menos 32 bytes aleatórios.
- O login permite até 10 tentativas por IP a cada 60 segundos.
- O cadastro permite até 3 tentativas por IP a cada 60 segundos.
- Operações autenticadas de escrita permitem até 60 chamadas por usuário a cada 60 segundos.
- Corpos JSON são limitados a 16 KiB, lidos em fluxo, e campos desconhecidos são rejeitados nas operações de escrita.
- Alterações de perfil, recipientes e registros de consumo são vinculadas ao ID do usuário autenticado.
- As respostas da API não são armazenadas em cache.

O JWT é stateless: o endpoint de logout confirma a operação, enquanto o frontend remove o token local. Um token já emitido continua válido até expirar; revogação imediata exigiria armazenamento de sessões ou uma lista de bloqueio, que não faz parte desta versão.

Ainda não há confirmação de e-mail nem recuperação de senha. Os limites de autenticação usam o recurso Rate Limiting do Cloudflare e são aplicados por endereço IP. A contagem é aproximada e independente por localização da rede Cloudflare; não equivale a um bloqueio global rígido.

## Configuração

Worker: `hydration-multiplayer-edition`
D1: `hydratation-multiplayer-edition` (nome legado do recurso já provisionado no Cloudflare; mantido para preservar a conexão com o banco existente)
Binding D1: `DB`
Binding assets: `ASSETS`
Bindings de limite: `AUTH_LOGIN_LIMITER`, `AUTH_REGISTER_LIMITER` e `API_WRITE_LIMITER`
Fuso: `America/Sao_Paulo`

Configure um secret forte (32 bytes aleatórios ou mais):

```bash
openssl rand -base64 32
npx wrangler secret put JWT_SECRET
```

Cole o valor gerado quando o Wrangler solicitar. Nunca coloque o secret no código, no README ou em variáveis versionadas.

## Desenvolvimento local

```bash
npm install
npm run build
npm test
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

Execute a migration remota apenas quando estiver pronto para inicializar o D1 real. Os bindings de Rate Limiting estão declarados em `wrangler.jsonc`; confirme que estão disponíveis no ambiente Cloudflare usado para o deploy.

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

A rota de cadastro retorna um erro explícito quando detectar tabelas ou colunas ausentes.

## Perfil da conta

- `GET /api/me` retorna os dados do usuário autenticado.
- `PATCH /api/me` atualiza nome, peso, altura e meta diária.
- O endpoint valida nome (1–60 caracteres), peso (30–250 kg), altura (100–250 cm) e meta (300–6000 ml).
- A atualização é restrita ao usuário da sessão e não exige migration.
- O e-mail permanece somente leitura nesta versão; alteração de e-mail e senha não fazem parte do gerenciamento de perfil atual.
