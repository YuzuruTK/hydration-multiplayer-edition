# Hydration

Aplicativo de hidratação com registro rápido de consumo, metas diárias e ranking entre participantes.

## Estado atual

O projeto está dividido em etapas:

- **Frontend:** login, cadastro, sessão, perfil, recipientes e consumo diário conectados à API.
- **Backend:** API REST em Cloudflare Workers, persistência em D1 e autenticação própria por e-mail e senha.
- **Demonstração:** mantém dados locais e participantes fictícios, isolados das contas oficiais.

O ranking global oficial e o histórico de hidratação consultam os dados registrados no D1. O histórico permite explorar 7, 30 ou 90 dias, com totais, médias, metas alcançadas, melhor dia e registros detalhados. O perfil permite atualizar nome, peso, altura e meta diária.

## Recuperação de senha

A recuperação de senha usa a API transacional do Resend. Para habilitar o envio em produção:

1. Cadastre o domínio de envio no Resend (recomendado: `mail.hydra.buron.dev`).
2. Adicione no DNS da Cloudflare os registros SPF, DKIM e, quando solicitado, DMARC exibidos pelo Resend.
3. Aguarde a verificação do domínio no painel do Resend.
4. Crie uma API Key com permissão de envio e configure no Worker:

```bash
npx wrangler secret put RESEND_API_KEY
```

O remetente padrão configurado em `wrangler.jsonc` é `Hydration <no-reply@mail.hydra.buron.dev>`. Se usar outro domínio/endereço, atualize `RESEND_FROM_EMAIL` antes do deploy. O link de recuperação expira em 15 minutos e só pode ser usado uma vez. Após a troca, todas as sessões anteriores são invalidadas.

A migration `0002_password_recovery.sql` precisa ser aplicada no D1 remoto antes de publicar a nova versão:

```bash
npm run db:migrate:remote
```

## Próximas funcionalidades planejadas

As funcionalidades abaixo ainda não foram implementadas:

- **Exportação e exclusão de conta:** permitir que o usuário exporte seus dados e solicite a exclusão da conta e dos registros associados.
- **Gamificação:** adicionar conquistas, objetivos, recompensas por consistência e progressão.

## Executar localmente

Requisitos: Node.js 20.19 ou superior.

```bash
npm install
npm run dev
```

Para validar a versão de produção e executar os testes:

```bash
npm test
npm run build
npm run preview
```

## Cloudflare

Consulte [docs/cloudflare-worker.md](docs/cloudflare-worker.md) para:
- Configuração do Worker e do D1.
- Configuração do secret `JWT_SECRET`.
- Migrations locais/remotas e deploy.
- Rotas, autenticação, limites de requisição e decisões de segurança.

O backend usa autenticação própria com JWT. Não depende de Cloudflare Access, Supabase ou de autenticação OTP.
