# TEIA 3D — Marco 1

Protótipo inicial da landing page da TEIA, com identidade Digital Aurora.

## Requisitos
- Node.js 20.9+
- npm

## Executar localmente
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Estrutura
- `app/`: rotas, layout e estilos globais
- `components/Landing.tsx`: landing page
- `public/`: assets estáticos (reservado)

## Identidade
- Midnight: `#211C3A`
- Violet: `#7957D5`
- Aqua: `#55CFC1`
- Lavender: `#EAE5FA`
- Ivory: `#F7F5F0`
- Tipografia: Sora + DM Sans

## Próximos marcos
1. Login e autenticação
2. Dashboard do educador
3. Cadastro e CRUD de estudantes
4. PostgreSQL e API
5. Integração real com IA
6. Histórico e área do estudante
7. Testes, documentação e deploy

## Observações
Esta entrega é o scaffold visual inicial. Ainda não contém autenticação, banco de dados, API de IA ou persistência. Não inserir dados reais de estudantes.


## Banco de dados PostgreSQL

A estrutura inicial do banco está em `database/migrations/001_estrutura_inicial.sql`.
Crie um projeto PostgreSQL no Neon, execute o SQL no editor do Neon e configure
`DATABASE_URL` nas variáveis de ambiente do servidor. Nunca publique credenciais.

Rotas iniciais:
- `GET /api/students` e `POST /api/students`
- `GET /api/educators` e `POST /api/educators`

A migração cria as tabelas `students`, `educators` e `learning_profiles`,
com duas chaves estrangeiras para relacionar perfis de aprendizagem a estudantes
e educadores. Os formulários atuais ainda usam armazenamento local do navegador;
a integração completa do CRUD com estas rotas é uma etapa posterior.
