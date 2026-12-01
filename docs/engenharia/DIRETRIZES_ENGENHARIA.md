# NoEstoque — Diretrizes de Engenharia

**Versão:** 0.1  
**Data:** 01/12/2026  
**Equipe:** TechVibe  
**Status:** proposta inicial para alinhamento da equipe

## 1. Objetivo

Estabelecer uma referência técnica compartilhada para o desenvolvimento do NoEstoque, orientando desenvolvedores e assistentes de IA. Priorizar simplicidade, segurança, manutenção, aprendizado e evolução incremental.

## 2. Escopo e fontes de verdade

- O PRD v0.6 (`../produto/PRD.md`) é a referência principal de produto adotada nesta sessão, sujeita ao alinhamento com João.
- Os documentos de fluxos e navegação complementam o PRD. Divergências devem ser registradas e discutidas, não resolvidas silenciosamente.
- O Trello organiza as tarefas; o repositório registra código, documentação e decisões técnicas.
- Não ampliar o MVP sem aprovação. Funcionalidades encontradas em projetos externos não são automaticamente requisitos.
- As regras de negócio, o motor de estoque, a modelagem e as referências externas terão documentos próprios.

## 3. Arquitetura e tecnologias

Preservar a direção tecnológica do projeto:

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Frontend | Angular e TypeScript | Interface, navegação, formulários, estados e integração com API |
| Backend | Java e Spring Boot | Regras de negócio, autorização, transações e API |
| Persistência | PostgreSQL | Integridade e armazenamento dos dados |
| Migrações | Flyway | Evolução versionada do esquema |
| Contratos | OpenAPI | Documentação dos contratos da API |
| Distribuição web | PWA | Experiência responsiva e instalável |

PostgreSQL, Flyway e OpenAPI representam a direção planejada, não uma afirmação de que já estejam implementados.

Proposta técnica: manter uma aplicação modular, com responsabilidades claras, evitando microsserviços, filas e infraestrutura adicional sem necessidade comprovada. Separar apresentação, serviços de negócio e persistência conforme a complexidade real de cada módulo.

## 4. Integridade e motor de estoque

- O backend é a autoridade sobre saldos e permissões; validações no frontend melhoram a experiência, mas não substituem as do servidor.
- Centralizar as operações que alteram estoque em um serviço de domínio, evitando alterações diretas de saldo por caminhos paralelos.
- Preservar o histórico das movimentações confirmadas. Correções devem seguir o fluxo definido pelo produto.
- Impedir saldo negativo, inclusive sob concorrência, e evitar duplicação por reenvio de solicitações.
- Operações pendentes de aprovação não devem alterar saldo antes da confirmação.
- Proposta de implementação: transações atômicas, controle de concorrência, idempotência persistente e tipos decimais exatos (BigDecimal/NUMERIC), com testes de integração.
- A estratégia concreta de bloqueios, precisão, correções e reconciliação será detalhada e validada nos documentos específicos.

## 5. Segurança

- Autenticar usuários e verificar autorização no backend em cada operação protegida.
- Definir isolamento dos dados por empresa antes de consolidar a persistência e disponibilizar o sistema a clientes.
- Não confiar em identificadores de empresa, perfil ou permissões enviados pelo cliente sem validação no servidor.
- Respeitar os perfis e permissões do PRD. Não importar regras de aprovação de projetos externos que conflitem com o produto.
- Não versionar senhas, tokens, chaves, arquivos `.env` reais ou dados privados de clientes. Utilizar configuração de exemplo sem segredos.
- Não executar scripts, instalar dependências ou incorporar código externo sem verificar origem, licença e riscos.
- Revisar dependências e vulnerabilidades; não aplicar correções automáticas potencialmente incompatíveis sem análise.
- Evitar dados sensíveis em logs. Planejar backup e restauração antes de uso externo.

## 6. Aproveitamento de projetos open source

Referências selecionadas:

- **StockYard-MVP:** estudo de regras de estoque, movimentações, disponibilidade, idempotência, correções e testes de domínio.
- **InvenTree:** estudo de arquitetura, modelagem, persistência, transações, concorrência, permissões e rastreabilidade.

Método de trabalho:

1. Selecionar uma funcionalidade prevista no escopo.
2. Identificar a implementação de referência e compreender seu funcionamento e limitações.
3. Comparar com o PRD e a arquitetura do NoEstoque.
4. Projetar uma solução compatível com Angular e Spring Boot.
5. Implementar incrementalmente, testar e documentar a origem quando aplicável.

Não substituir nossa stack, importar projetos inteiros ou assumir que uma solução externa é segura ou correta. As auditorias preliminares foram estáticas e não constituem garantia de segurança.

Ambas as referências possuem licença MIT identificada nas cópias analisadas. Antes de reutilizar código, verificar a licença do componente específico. Preservar os avisos de copyright e licença exigidos para código reutilizado ou adaptado substancialmente, inclusive em distribuições. Registrar origem, versão ou commit, arquivos relevantes e alterações. O estudo de ideias não exige copiar sua implementação.

## 7. Qualidade de código e interface

- Preferir soluções pequenas, legíveis e fáceis de manter; evitar abstrações prematuras.
- Centralizar regras compartilhadas e evitar fontes de dados duplicadas.
- Utilizar nomes claros e consistentes com o domínio do produto.
- Preservar a identidade visual, os tokens e os componentes reutilizáveis do projeto.
- Considerar desktop, tablet e smartphone, acessibilidade, teclado, foco, contraste e áreas de toque.
- Tratar estados de carregamento, vazio, erro e sucesso. Não apresentar sucesso antes da confirmação do servidor.
- Dados demonstrativos devem ser identificados e não confundidos com dados reais.
- O PWA não implica suporte a movimentações offline; respeitar o escopo conectado do MVP.

## 8. Contratos e testes

- Definir contratos de API antes da integração entre frontend e backend: campos, tipos, autenticação, respostas, erros e versionamento.
- Validar entradas no servidor e retornar erros compreensíveis sem expor detalhes internos.
- Testar regras de negócio, limites, permissões, isolamento entre empresas, concorrência, reenvio e falhas transacionais quando aplicáveis.
- Testar componentes e fluxos críticos do frontend, incluindo acessibilidade e responsividade.
- Executar os builds e testes pertinentes às alterações antes de considerar uma tarefa concluída.
- Registrar testes efetivamente executados e resultados. Não declarar aprovação de testes não executados.

## 9. Fluxo de desenvolvimento e Git

1. Consultar o estado do repositório, a documentação vigente e a tarefa no Trello.
2. Alinhar escopo, dependências e critérios de aceitação.
3. Implementar uma mudança coerente por vez.
4. Revisar o diff, verificar arquivos sensíveis e executar validações pertinentes.
5. Criar commits objetivos e separados por finalidade.
6. Atualizar a documentação e o Trello de acordo com o progresso real.

Trabalhar na branch `develop` conforme a prática atual. Não misturar alterações pendentes de outros trabalhos em um commit. Evitar comandos destrutivos, sobrescrita de alterações alheias e publicação sem alinhamento. A integração à `main` deve ser coordenada pela equipe.

Convenção proposta: mensagens de commit com prefixos `feat:`, `fix:`, `docs:`, `test:`, `refactor:` e `style:`, conforme a natureza da mudança.

## 10. Colaboração entre desenvolvedores e IAs

- Consultar o PRD, as diretrizes, as decisões técnicas e o contexto atual antes de propor alterações.
- Verificar o código existente; não presumir que uma tarefa planejada já foi implementada.
- Explicar decisões importantes e apresentar alternativas quando houver impacto relevante.
- Solicitar alinhamento antes de alterar arquitetura, escopo, permissões, contratos ou dependências importantes.
- Não inventar resultados, commits, testes ou estados de tarefas.
- Não enviar segredos ou dados privados a serviços externos.
- Manter um documento de contexto atual compartilhado, substituindo informações desatualizadas ao final das sessões.
- Preservar o histórico de desenvolvimento separadamente, registrando alterações, commits, validações, pendências e decisões.
- Usar documentação versionada como referência durável, evitando depender exclusivamente de mensagens ou memórias individuais das IAs.

Os nomes e formatos definitivos dos arquivos de acompanhamento serão definidos na etapa de documentação de desenvolvimento.

## 11. Decisões pendentes de alinhamento

- Confirmar com João a adoção do PRD v0.6 e revisar divergências com fluxos, navegação e Trello.
- Detalhar permissões dos perfis e fluxos de aprovação ainda indefinidos no PRD.
- Definir modelagem de dados, isolamento por empresa, precisão e estratégia transacional.
- Consolidar regras de negócio e desenho do motor de estoque.
- Definir contratos da API e sequência de integração.
- Formalizar critérios de revisão, integração de branches e documentação de desenvolvimento.

## 12. Manutenção deste documento

Este documento deve ser atualizado quando houver mudanças nas diretrizes ou decisões de engenharia, não a cada sessão. Propostas devem ser distinguidas de decisões aprovadas. Alterações relevantes devem ser discutidas pela equipe e versionadas no Git.

| Versão | Data | Alteração |
|---|---|---|
| 0.1 | 01/12/2026 | Proposta inicial das diretrizes de engenharia |
