# NoEstoque — Contexto compartilhado para IAs

Versão 0.1 | 01/12/2026 | Proposta de procedimento da equipe

## Projeto e objetivo
NoEstoque é um sistema de gestão de estoque para pequenos negócios da TechVibe. A V1 prioriza catálogo, movimentações, contagem, aprovações, permissões, histórico, dashboard descritivo e PWA conectada. Stack: Angular/TypeScript, Java/Spring Boot e PostgreSQL/Flyway (persistência planejada).

## Ordem de consulta
1. `../produto/PRD.md` (v0.6): referência principal de produto.
2. `../produto/FLUXOS_APLICATIVO.md` e `../produto/NAVEGACAO.md`: referências de fluxo anteriores; divergências com o PRD precisam de revisão.
3. `../engenharia/DIRETRIZES_ENGENHARIA.md` e `../engenharia/REGRAS_DE_NEGOCIO.md`.
4. `../engenharia/MOTOR_DE_ESTOQUE.md` e `../engenharia/MODELAGEM_DE_DADOS.md`: propostas técnicas, não descrição de código já implementado.
5. `../engenharia/REFERENCIAS_OPEN_SOURCE.md` e `../engenharia/GUIA_PESQUISA_E_ADAPTACAO_OPEN_SOURCE.md`.
6. `STATUS_ATUAL.md` para o ponto de retomada; `HISTORICO_DESENVOLVIMENTO.md` para decisões anteriores.
7. Código, Git e [Trello compartilhado]) para confirmar a situação real.

Em caso de conflito, não inventar uma resolução: sinalizar a divergência e solicitar alinhamento. O PRD v0.6 prevalece sobre fluxos anteriores para requisitos de produto. Propostas de engenharia não são automaticamente aprovadas.

## Procedimento de trabalho
- Antes de alterar código, conferir branch, status, tarefa e arquivos relevantes. Não sobrescrever trabalho de outro colaborador.
- Trabalhar em mudanças pequenas, explicar objetivo e critérios de aceitação. Preservar a stack e o escopo da V1.
- Backend é autoridade para saldo, permissões e integridade; frontend não substitui validações do servidor.
- Não expor segredos, executar scripts desconhecidos, instalar dependências sem autorização ou publicar mudanças sem acordo.
- Consultar StockYard e InvenTree sob demanda, com análise local somente leitura pelo Codex. Solicitar relatório com caminhos, evidências, riscos, licença e sugestões; fornecer o relatório à IA da sessão NoEstoque. Não importar código automaticamente.
- Validar mudanças com testes e build pertinentes; registrar comandos executados e resultados reais, inclusive falhas e testes não realizados.
- Usar commits específicos; não incluir alterações alheias com `git add .` sem revisão.
- Ao encerrar, atualizar status, acrescentar histórico e alinhar Trello. Não afirmar que houve push, teste ou aprovação sem evidência.

## Manutenção dos documentos
`STATUS_ATUAL.md` deve ser reescrito para representar o estado mais recente. `HISTORICO_DESENVOLVIMENTO.md` recebe novas entradas, preservando as antigas. Este contexto muda quando o procedimento ou as referências mudarem. Registrar decisões relevantes nos documentos de produto/engenharia correspondentes, não apenas no histórico.

Este arquivo é uma referência a ser fornecida à IA junto aos documentos pertinentes; não garante carregamento automático por todas as ferramentas.
