# Roadmap de conclusão — MVP funcional da TEIA

Este documento acompanha a conclusão do MVP. Os itens abaixo são metas de trabalho, não declarações de funcionalidades já concluídas.

## Critério de aceite do MVP

Um educador consegue gerenciar seus registros, cadastrar estudantes, registrar e consultar informações pedagógicas necessárias, solicitar uma adaptação de atividade com IA, revisar o resultado e manter o histórico necessário. Os dados persistem no PostgreSQL e a aplicação apresenta erros de forma compreensível.

A IA é ferramenta de apoio. Não diagnostica, não rotula estudantes e não toma decisões pedagógicas no lugar do educador.

## Fase 1 — Auditoria e documentação

- [x] Confirmar branch padrão `main` e repositório.
- [x] Criar branch de trabalho `docs/auditoria-mvp`.
- [x] Mapear rotas de estudantes, educadores e inteligência.
- [x] Identificar a migração inicial e a conexão PostgreSQL.
- [x] Atualizar documentação para refletir o código atual.
- [x] Revisar componentes de estudantes, painel e configuração de build.
- [ ] Executar build e lint em ambiente de CI.

## Fase 2 — Dados e perfis de aprendizagem

- [x] Conferir o modelo de dados de `learning_profiles`.
- [x] Definir campos do perfil limitados a preferências e estratégias; orientar a não inserir diagnósticos ou dados clínicos.
- [x] Implementar API para criar, consultar, atualizar e excluir perfis.
- [x] Relacionar perfil, estudante e educador com integridade referencial.
- [x] Integrar a interface de perfis ao cadastro e à consulta de estudantes.
- [x] Validar manualmente cadastro, consulta após atualização, edição e exclusão com registros fictícios no Preview.

## Fase 3 — Inteligência pedagógica e atividades

- [ ] Revisar validação de entrada, limites e tratamento de erros da rota de IA.
- [ ] Definir um formato consistente para a atividade adaptada e seus metadados.
- [ ] Garantir que prompts não recebam nomes ou identificadores de estudantes.
- [ ] Permitir ao educador revisar e ajustar a proposta antes de considerá-la final.
- [ ] Registrar atividades e resultados necessários no banco, sem armazenar dados excessivos.
- [ ] Testar respostas válidas, inválidas, indisponibilidade e limite da API.

## Fase 4 — Fluxo principal do educador

- [ ] Revisar o painel e a navegação entre estudantes, perfis e inteligência.
- [ ] Exibir estados de carregamento, vazio, sucesso e erro.
- [ ] Garantir que alterações e exclusões sejam refletidas após recarregar a página.
- [ ] Verificar responsividade e acessibilidade básica.

## Fase 5 — Segurança, privacidade e qualidade

- [x] Integrar Clerk para login, cadastro e sessão no Preview.
- [x] Exigir sessão nas APIs de estudantes, educadores, perfis e inteligência.
- [x] Adicionar owner_id e filtros por usuário nas operações de dados.
- [ ] Executar migration 002 no Neon e atribuir registros legados ao primeiro usuário autorizado.
- [ ] Testar isolamento entre duas contas distintas.
- [ ] Promover chaves Clerk para Production somente após validação do Preview.
- [ ] Impedir acesso indevido entre educadores/instituições.
- [ ] Revisar validação de dados, exposição de erros e logs.
- [ ] Documentar finalidade, dados coletados, retenção e exclusão.
- [ ] Revisar dependências e variáveis de ambiente.
- [ ] Adicionar testes automatizados aos fluxos críticos.

## Fase 6 — Entrega

- [ ] Atualizar documentação de instalação, migrações e variáveis.
- [ ] Executar lint e build com sucesso.
- [ ] Testar os fluxos em Preview da Vercel.
- [ ] Revisar cada PR antes de integrar à `main`.
- [ ] Validar o deploy de produção após a integração final.

## Fluxo Git obrigatório

1. Criar uma branch a partir da `main` atual.
2. Fazer alterações somente na branch de trabalho.
3. Abrir um PR pequeno, com objetivo e testes descritos.
4. Conferir diff e resultado do CI/Preview.
5. Integrar somente após revisão e validação.
6. Atualizar a branch de trabalho a partir da `main` para a próxima etapa.

## Limites do MVP

Não fazem parte desta primeira entrega: aplicativo móvel nativo, marketplace de conteúdos, análise preditiva de desempenho, diagnóstico automatizado ou decisões automáticas sobre estudantes.
