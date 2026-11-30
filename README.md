# Hydration

Aplicativo de hidratação com registro rápido de consumo, metas diárias e ranking entre participantes.

## Estado atual

O projeto está dividido em etapas:

- **Frontend:** interface de login/cadastro e funcionalidades de hidratação ainda operam localmente no navegador.
- **Backend:** API REST em Cloudflare Workers, persistência em D1 e autenticação própria por e-mail e senha.
- **Autenticação:** o Worker armazena hashes PBKDF2 das senhas e emite tokens JWT para as rotas privadas. O frontend ainda precisa ser conectado à API.

A demonstração mantém dados locais e participantes fictícios apenas para apresentar a experiência. Esses dados não representam contas reais nem participam do ranking oficial.

## Executar localmente

Requisitos: Node.js 20.19 ou superior.

```bash
npm install
npm run dev
```

Para validar a versão de produção:

```bash
npm run build
npm run preview
```

## Cloudflare

Consulte [docs/cloudflare-worker.md](docs/cloudflare-worker.md) para:
- Configuração do Worker e do D1.
- Configuração do secret `JWT_SECRET`.
- Migrations locais/remotas e deploy.
- Rotas e decisões de segurança.

O backend usa autenticação própria com JWT. Não depende de Cloudflare Access, Supabase ou de autenticação OTP.
