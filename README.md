# Contatos WhatsApp

MVP web para organizar até 40 contatos por dia e abrir conversas do WhatsApp com mensagens preparadas para envio manual.

## O que o sistema faz

- Cadastro, edição, exclusão, busca e filtros de clientes.
- Importação CSV com normalização de telefone e deduplicação.
- Seleção diária de até 40 clientes.
- Priorização automática por nunca contatado, contato mais antigo e exclusão de `Não contatar`.
- Modelos de mensagem com `{{nome}}`.
- Tela de contato em sequência.
- Link oficial `https://wa.me/NUMERO?text=MENSAGEM`.
- Histórico de contatos e respostas.
- Autenticação simples por e-mail e senha.
- PostgreSQL + Prisma.

## Importante sobre WhatsApp

Este projeto não automatiza o WhatsApp Web. Não usa Selenium, Puppeteer, Playwright ou simulação de cliques. O sistema apenas prepara a mensagem e abre o link oficial; o usuário faz o envio final manualmente.

## Requisitos

- Node.js 20+
- PostgreSQL
- Git

## Instalação local

```bash
npm install
cp .env.example .env
```

Preencha `DATABASE_URL`, `AUTH_SECRET` e `NEXTAUTH_URL`.

Crie as tabelas:

```bash
npx prisma migrate dev --name init
```

Crie o usuário inicial:

```bash
npm run db:seed
```

Por padrão, o seed usa `admin@example.com` / `admin123`. Para produção, defina `ADMIN_EMAIL` e `ADMIN_PASSWORD` temporariamente antes de executar o seed.

Inicie:

```bash
npm run dev
```

Abra `http://localhost:3000`.

## Validação do projeto

```bash
npm run typecheck
npm run build
```

O projeto usa Next.js App Router e Prisma. O comando de build executa `prisma generate` antes do build do Next.js.

## PostgreSQL

Você pode usar qualquer PostgreSQL compatível com Vercel. Crie o banco, copie a connection string para `DATABASE_URL` e rode `npx prisma migrate deploy` no ambiente de produção.

## Deploy na Vercel

1. Crie um repositório no GitHub e envie o projeto.
2. Entre na Vercel e importe o repositório.
3. Configure `DATABASE_URL` com a URL do PostgreSQL.
4. Configure `AUTH_SECRET` com um segredo longo e aleatório.
5. Configure `NEXTAUTH_URL` com o domínio da aplicação, por exemplo `https://seu-projeto.vercel.app`.
6. Faça o deploy.
7. Após o primeiro deploy, execute as migrations de produção com `npx prisma migrate deploy` usando o mesmo `DATABASE_URL` de produção. Isso pode ser feito localmente de forma controlada ou em um job de CI.
8. Execute o seed uma única vez para criar o usuário inicial, usando `ADMIN_EMAIL` e `ADMIN_PASSWORD` seguros.

## Variáveis

```env
DATABASE_URL=
AUTH_SECRET=
NEXTAUTH_URL=
```

O código não contém segredos.

## Estrutura

- `app/` páginas e rotas da aplicação.
- `components/` componentes de interface.
- `lib/` Prisma, autenticação, telefone, datas e templates.
- `prisma/` schema e seed.
- `public/` arquivos públicos.

## Fluxo diário

1. Cadastre ou importe clientes.
2. Crie um modelo em Mensagens.
3. Em Contatos de Hoje, selecione clientes manualmente ou use a seleção automática.
4. Abra o WhatsApp pelo botão oficial.
5. Confira a mensagem e envie manualmente.
6. Marque o resultado no sistema.
7. Consulte o histórico.
