# NoEstoque — Contexto compartilhado para IAs

Versão 0.5 | 23/12/2026 | Proposta de procedimento da equipe

## 1. Projeto e objetivo

NoEstoque é um sistema de gestão de estoque para pequenos negócios da TechVibe.

A V1 prioriza catálogo, movimentações, contagem, aprovações, permissões, histórico, dashboard descritivo e PWA conectada.

Stack oficial:
- Frontend: Angular e TypeScript.
- Backend: Java e Spring Boot.
- Banco de dados: PostgreSQL.
- Migrations: Flyway.

Preservar a stack e o escopo aprovado da V1.

## 2. Ordem de consulta e retomada

Antes de iniciar uma sessão de desenvolvimento:

1. Ler este arquivo para compreender o procedimento da equipe.
2. Ler STATUS_ATUAL.md para compreender o estado geral do projeto.
3. Consultar HISTORICO_DESENVOLVIMENTO.md, especialmente as sessões recentes e aquelas ainda não acompanhadas pelo desenvolvedor.
4. Conferir branch, Git status, commits recentes e situação do repositório remoto.
5. Consultar o Trello compartilhado, incluindo tarefas em andamento, revisões e backlog.
6. Consultar os documentos de produto e engenharia pertinentes à tarefa.
7. Inspecionar o código real antes de propor alterações.

Trello compartilhado:
https://trello.com/b/APnLOWO2/noestoque-copia

Não depender exclusivamente da memória de conversas anteriores.

Não assumir que uma funcionalidade está implementada apenas porque aparece na documentação ou no Trello.

## 3. Referências de produto e engenharia

### Produto

- ../produto/PRD.md — referência principal de produto, atualmente v0.6.
- ../produto/FLUXOS_APLICATIVO.md — referência de fluxos.
- ../produto/NAVEGACAO.md — referência de navegação.

Os documentos de fluxo e navegação anteriores podem apresentar divergências com o PRD vigente.

### Engenharia

- ../engenharia/DIRETRIZES_ENGENHARIA.md
- ../engenharia/REGRAS_DE_NEGOCIO.md
- ../engenharia/MOTOR_DE_ESTOQUE.md
- ../engenharia/MODELAGEM_DE_DADOS.md
- ../engenharia/AUTENTICACAO.md
- ../engenharia/REFERENCIAS_OPEN_SOURCE.md
- ../engenharia/GUIA_PESQUISA_E_ADAPTACAO_OPEN_SOURCE.md

Propostas técnicas não representam automaticamente funcionalidades implementadas ou decisões aprovadas.

Em caso de conflito, sinalizar a divergência e solicitar alinhamento. O PRD vigente prevalece sobre documentos anteriores para requisitos de produto.

## 4. Procedimento de desenvolvimento

- Conferir tarefa, branch, status e arquivos relevantes antes de alterar código.
- Não sobrescrever trabalho de outro colaborador.
- Trabalhar em mudanças pequenas e controladas.
- Explicar objetivos, decisões e critérios de aceitação.
- Não avançar para alterações relevantes sem alinhamento com o desenvolvedor.
- Backend é autoridade para saldo, permissões e integridade.
- Frontend não substitui validações do servidor.
- Não expor segredos ou executar scripts desconhecidos.
- Não instalar dependências ou publicar alterações sem autorização.
- Validar mudanças com build e testes pertinentes.
- Registrar resultados reais, incluindo falhas e limitações.
- Utilizar commits específicos e revisar os arquivos antes do staging.
- Evitar git add . sem revisão.
- Ao encerrar, atualizar documentação e alinhar Trello.

### 4.1. Scripts oficiais de desenvolvimento

Consultar scripts/README.md durante a retomada de cada sessão.

Priorizar obrigatoriamente os scripts DevEx existentes:

- check.ps1: conferência do repositório.
- check.ps1 -Fetch: conferência do remoto.
- start-frontend.ps1: inicialização do frontend.
- start-backend.ps1: inicialização do backend.
- validate-frontend.ps1: validação do frontend.
- validate-backend.ps1: validação do backend.
- validate-all.ps1: validação integrada.
- finish-session.ps1: revisão Git antes de commits e encerramento.

Não substituir essas rotinas por comandos manuais equivalentes sem justificativa.

Criar commits intermediários em pontos estáveis e validados.

Quando Daniel delegar implementações ao Codex, a IA poderá editar código, escrever testes e atualizar documentação. A execução de builds, testes, servidores, staging, commits e push permanece sob controle de Daniel, utilizando os scripts DevEx.

Auditorias devem distinguir falhas comprovadas, riscos e melhorias. Não ampliar critérios de aceite sem alinhamento. Validações complementares podem permanecer registradas separadamente após o cumprimento do escopo original.

Atualizar o Trello conforme evidências e autorização do desenvolvedor.

Durante validações locais, informar os links de acesso e os identificadores das contas de teste, sem registrar senhas.

## 5. Pesquisa e adaptação open source

StockYard-MVP e InvenTree são referências técnicas selecionadas.

Consultar esses projetos somente quando houver necessidade relacionada à tarefa.

Priorizar análise local e estática, utilizando ferramentas como Codex em modo somente leitura.

Solicitar relatórios contendo caminhos, evidências, riscos, licenças e sugestões de adaptação.

Fornecer os relatórios à IA responsável pela sessão do NoEstoque.

Não importar código automaticamente.
Compreender, adaptar, respeitar licenças e validar.

## 6. Segurança e manutenção de dependências

Adotar segurança desde as primeiras etapas do desenvolvimento.

Ao identificar vulnerabilidades:

1. Registrar o resultado da auditoria.
2. Identificar dependências diretas e transitivas afetadas.
3. Avaliar gravidade, exposição e compatibilidade.
4. Preservar alterações locais antes da manutenção.
5. Isolar correções em branch específica quando necessário.
6. Priorizar mecanismos oficiais de atualização.
7. Simular alterações quando a ferramenta permitir.
8. Não utilizar --force ou --legacy-peer-deps para contornar conflitos sem análise e aprovação.
9. Executar nova auditoria, build e testes.
10. Validar funcionalidades afetadas.
11. Revisar alterações antes do commit e integração.
12. Registrar resultados e pendências.

Zero vulnerabilidades reportadas por uma auditoria não representa garantia absoluta de segurança.

Dependabot, GitHub Actions e outras automações de segurança devem ser avaliados e implementados mediante alinhamento da equipe.

## 7. Responsabilidade dos documentos

### CONTEXTO_IA.md

Define como as IAs devem compreender, consultar e trabalhar no projeto.

Atualizar quando houver mudanças no procedimento, referências ou diretrizes compartilhadas.

### STATUS_ATUAL.md

Representa o estado geral e consolidado do projeto, não apenas a última sessão.

Deve conter, quando pertinente:

- Estado do frontend e backend.
- Funcionalidades existentes e nível de implementação.
- Versões e configurações relevantes.
- Entregas recentes.
- Decisões técnicas vigentes.
- Tarefas em andamento.
- Pendências e bloqueios.
- Alterações locais ainda não publicadas.
- Resultados de validação.
- Assuntos aguardando alinhamento entre desenvolvedores.
- Próximos passos e ponto de retomada.

Reescrever e consolidar a cada atualização.

Preservar informações anteriores que continuam relevantes, mesmo quando não foram trabalhadas na sessão mais recente.

Retirar informações obsoletas ou resolvidas quando não forem mais necessárias para compreender o estado atual.

Não impor limite artificial de linhas.
Priorizar clareza, precisão e contexto suficiente.

### HISTORICO_DESENVOLVIMENTO.md

Registro acumulativo e cronológico das sessões.

Acrescentar novas entradas sem apagar as anteriores.

Registrar:

- Data e objetivo.
- Tarefas relacionadas.
- Entregas e arquivos alterados.
- Problemas encontrados.
- Decisões e justificativas.
- Estratégias utilizadas.
- Comandos e resultados relevantes.
- Testes, auditorias e limitações.
- Commits e situação da publicação.
- Aprendizados e pendências.

Consultar o histórico para recuperar acontecimentos e decisões de sessões anteriores.

### Documentos de produto e engenharia

Concentram requisitos, regras de negócio, arquitetura, modelagem e decisões técnicas duradouras.

Decisões relevantes devem ser registradas nos documentos correspondentes, não apenas no status ou histórico.

## 8. Alinhamento entre desenvolvedores

Preservar no STATUS_ATUAL.md os assuntos que ainda precisam de discussão ou aprovação conjunta.

Não considerar uma decisão alinhada apenas porque foi documentada por um desenvolvedor ou sugerida por uma IA.

Quando um colaborador retornar após um período de ausência, consultar o histórico das sessões que ele ainda não acompanhou.

Após confirmação do alinhamento, registrar as decisões nos documentos pertinentes e retirar as pendências resolvidas do status.

## 9. Encerramento de sessão

Seguir esta ordem:

1. Conferir alterações locais e situação do Git.
2. Executar as validações pertinentes à funcionalidade.
3. Revisar os arquivos e criar commits específicos da implementação.
4. Atualizar o STATUS_ATUAL.md, preservando o contexto vigente.
5. Acrescentar a sessão ao HISTORICO_DESENVOLVIMENTO.md.
6. Atualizar o CONTEXTO_IA.md e documentos técnicos quando necessário.
7. Revisar e criar o commit da documentação.
8. Conferir a situação do repositório remoto.
9. Publicar os commits de implementação e documentação juntos, mediante autorização.
10. Confirmar a publicação.
11. Atualizar o Trello conforme o progresso real.
12. Informar claramente o ponto de retomada.
13. Encerrar servidores e ferramentas temporárias que não sejam mais necessários.

A documentação deve ser atualizada e versionada antes do push, permitindo que os colaboradores recebam código e contexto atualizados juntos.

Não publicar alterações sem autorização do desenvolvedor.

Não afirmar que houve commit, push, teste, implementação ou aprovação sem evidência.

Preservar alterações locais não relacionadas à tarefa e não descartar backups sem validação.

Antes de encerrar:

1. Conferir alterações locais e situação do Git.
2. Registrar validações efetivamente realizadas.
3. Atualizar o status consolidado.
4. Acrescentar a sessão ao histórico.
5. Atualizar documentos técnicos quando necessário.
6. Alinhar o Trello com o progresso real.
7. Informar claramente o ponto de retomada.

Não afirmar que houve commit, push, teste, implementação ou aprovação sem evidência.

## 10. Limitações do contexto compartilhado

Este arquivo orienta o trabalho das IAs, mas não garante carregamento automático por todas as ferramentas.

O desenvolvedor deve fornecer ou solicitar explicitamente a leitura dos documentos necessários.

A documentação não substitui a inspeção do código, do Git, dos testes e das tarefas reais.
