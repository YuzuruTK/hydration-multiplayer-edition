# Hydration

Aplicativo de hidratação com registro rápido de consumo, metas diárias e ranking entre participantes.

## Estado atual

O projeto está dividido em etapas:

- **Frontend:** login, cadastro, sessão, perfil, recipientes e consumo diário conectados à API.
- **Backend:** API REST em Cloudflare Workers, persistência em D1 e autenticação própria por e-mail e senha.
- **Demonstração:** mantém dados locais e participantes fictícios, isolados das contas oficiais.

O ranking global oficial e o histórico de hidratação consultam os dados registrados no D1. O histórico permite explorar 7, 30 ou 90 dias, com totais, médias, metas alcançadas, melhor dia e registros detalhados. O perfil permite atualizar nome, peso, altura e meta diária.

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
