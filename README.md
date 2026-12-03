# TEIA — Tecnologia Educacional Inclusiva e Adaptativa

A TEIA é uma plataforma de apoio pedagógico que busca ajudar educadores a planejar e adaptar atividades, considerando diferentes formas de participação e aprendizagem. A inteligência artificial atua como apoio: as recomendações precisam ser revisadas e validadas pelo educador.

## Estado atual do projeto

O repositório contém uma aplicação Next.js com interface web, integração com PostgreSQL hospedado no Neon e um endpoint de apoio pedagógico conectado à API da Groq.

### Funcionalidades já presentes no código

- Interface da plataforma e painel do educador.
- Módulo de cadastro, consulta, edição e exclusão de educadores.
- Módulo de cadastro, consulta, edição e exclusão de estudantes.
- Persistência dos registros de educadores e estudantes no PostgreSQL.
- Endpoint `POST /api/intelligence` para solicitar uma análise pedagógica à IA.
- Migração SQL inicial com as tabelas `educators`, `students` e `learning_profiles`.

> A existência de código no repositório não significa, por si só, que todos os fluxos foram testados em produção. A validação funcional e de segurança faz parte do plano de conclusão do MVP.

## Tecnologias

- Next.js 15 e React 19
- TypeScript
- PostgreSQL (Neon)
- Groq API para geração de recomendações pedagógicas
- Vercel para hospedagem

## Requisitos

- Node.js 20.9 ou superior
- npm
- Uma instância PostgreSQL compatível

## Configuração local

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env.local` com as variáveis necessárias:

```env
DATABASE_URL="sua_url_de_conexao_postgresql"
GROQ_API_KEY="sua_chave_da_groq"
```

3. Execute a migração SQL disponível em `database/migrations/001_estrutura_inicial.sql` no banco de dados.

4. Inicie a aplicação:

```bash
npm run dev
```

Acesse http://localhost:3000.

## Rotas de API identificadas

| Rota | Métodos identificados | Finalidade |
|---|---|---|
| `/api/students` | GET, POST, PATCH, DELETE | Operações de estudantes |
| `/api/educators` | GET, POST, PATCH, DELETE | Operações de educadores |
| `/api/learning-profiles` | GET, POST, PATCH, DELETE | Perfis vinculados a estudantes e educadores |
| `/api/intelligence` | POST | Solicitar análise pedagógica à IA |

As rotas de estudantes, educadores e perfis utilizam PostgreSQL e exigem sessão autenticada via Clerk. A rota de inteligência também exige sessão e depende de `GROQ_API_KEY`.

### Autenticação e isolamento

Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` e `CLERK_SECRET_KEY` na Vercel. A migration `database/migrations/002_isolamento_por_usuario.sql` adiciona `owner_id` para separar registros por conta. Execute-a no Neon antes de testar as rotas autenticadas. Registros antigos ficam sem proprietário (`owner_id IS NULL`) até serem atribuídos explicitamente ao usuário responsável; não serão exibidos automaticamente a outras contas.

## Plano para concluir o MVP

O acompanhamento detalhado está em [docs/MVP_ROADMAP.md](docs/MVP_ROADMAP.md). As prioridades são:

1. Auditar e testar os fluxos existentes.
2. Implementar o ciclo completo dos perfis de aprendizagem.
3. Consolidar a geração, revisão e registro de atividades adaptadas.
4. Finalizar o fluxo do educador e a experiência principal.
5. Revisar segurança, privacidade, acessibilidade e documentação.
6. Executar testes e validar o deploy.

## Segurança e uso responsável

- Nunca versione arquivos `.env`, senhas, tokens ou chaves de API.
- Não utilize dados reais ou identificáveis de estudantes em testes ou prompts de IA.
- Colete apenas informações necessárias para a finalidade pedagógica.
- Não use a IA para diagnosticar, rotular ou tomar decisões educacionais automaticamente.
- O educador deve revisar e validar o conteúdo gerado antes de utilizá-lo.
- Antes de uso institucional, revisar controles de acesso, privacidade, retenção e exclusão de dados à luz da LGPD e das regras aplicáveis.

## Identidade visual

- Midnight: `#211C3A`
- Violet: `#7957D5`
- Aqua: `#55CFC1`
- Lavender: `#EAE5FA`
- Ivory: `#F7F5F0`
- Tipografia: Sora + DM Sans
