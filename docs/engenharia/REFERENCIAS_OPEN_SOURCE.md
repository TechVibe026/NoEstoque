# NoEstoque — Referências Open Source

**Versão:** 0.1 | **Data:** 01/12/2026 | **Status:** proposta para alinhamento da equipe TechVibe.

## 1. Finalidade

Catálogo de conhecimentos identificados nas análises anteriores para orientar tarefas do NoEstoque. Não é autorização para copiar código nem ampliação do MVP. O PRD v0.6 prevalece sobre decisões dos projetos estudados; divergências devem ser registradas e discutidas.

Este catálogo consolida os achados já discutidos, sem nova inspeção dos repositórios locais. Os caminhos, funções e linhas abaixo são indicações dos relatórios anteriores e devem ser reconfirmados no Codex antes de qualquer adaptação. Nenhuma implementação é declarada concluída.

## 2. Repositórios de referência

| Projeto | Origem | Caminho local sugerido | Revisão analisada |
|---|---|---|---|
| StockYard-MVP | https://github.com/SDLC-corp/StockYard-MVP | `C:\OpenSource\StockYard-MVP` | `a46187cf50825dae908822270553321075920bbb` |
| InvenTree | https://github.com/inventree/InvenTree | `C:\OpenSource\InvenTree` | `819231c342e2631defbb687fbde0532a07f0b134` |

StockYard: React/TypeScript, domínio de estoque executado no navegador com persistência local. Referência para algoritmos, não para infraestrutura de produção.

InvenTree: Python/Django, API REST e banco relacional, arquitetura modular com processamento em segundo plano. Referência para persistência, integridade, concorrência e organização de domínio.

Ambos apresentaram licença MIT nas análises locais anteriores. Inventorydos foi descartado como fonte de reutilização por falta de licença identificada e limitações técnicas.

## 3. Catálogo prioritário — V1

Prioridade A: consultar antes de implementar a respectiva tarefa. Os identificadores REF são internos deste catálogo; os números de cards correspondem ao planejamento anteriormente consultado, sujeito a atualização no Trello.

| ID | Conhecimento | Referência a investigar | Adaptação proposta | Card |
|---|---|---|---|---|
| REF01 | Motor central | StockYard `src/domain/services.ts`, `postStock()` (~250) | Serviço Java centraliza movimentações confirmadas; frontend não altera saldo diretamente | #10, #11 |
| REF02 | Saldo e validação | StockYard `services.ts`, `available()` (~90), efeitos das movimentações | Saldo físico conforme PRD; não introduzir reservas ou bloqueios comerciais fora do escopo | #10 |
| REF03 | Produto separado de saldo | InvenTree `part/models.py`, `stock/models.py`, modelos `Part` e `StockItem` | Produto cadastral, saldo por empresa/produto e histórico; um local de estoque na V1 | #6, #9, #10 |
| REF04 | Concorrência | InvenTree `stock/models.py`, `lock_quantity()` (~3338–3367) | Reavaliar saldo dentro da transação; estudar bloqueio pessimista com PostgreSQL/JPA | #10, #11 |
| REF05 | Atomicidade | InvenTree `stock/models.py` (~3238, 3410, 3503, 3556); StockYard `store.ts` | Saldo, movimento e decisão associada persistidos atomicamente; rollback integral em falha | #10, #11, #12 |
| REF06 | Idempotência | StockYard `services.ts`, `postStock()` | Chave com escopo por empresa/operação, unicidade persistente e verificação de conteúdo; mesma solicitação não duplica efeitos | #11, #14 |
| REF07 | Histórico e correção | StockYard `services.ts`, estorno (~470); InvenTree eventos de rastreamento | Preservar original e vincular correção; fluxo de correção ainda exige definição | #11, #14 |
| REF08 | Aprovação | StockYard `services.ts` (~569), InvenTree permissões e estados | Solicitação pendente não altera saldo; decisão autorizada e rastreável; respeitar autoaprovação do gerente prevista no PRD | #8, #12 |
| REF09 | Auditoria | StockYard registros de alterações; InvenTree módulo `audit` | Registrar empresa, autor, operação, decisão e horários sem expor segredos | #14 |
| REF10 | Quantidades decimais | InvenTree campos decimais em `stock/models.py` | Java BigDecimal e PostgreSQL NUMERIC; precisão conforme unidade e decisão do PRD, sem arredondamento silencioso | #6, #9, #11 |
| REF11 | Testes de domínio | StockYard `src/domain/services.test.ts`; InvenTree `stock/tests.py` (~2444) | Testar saldo insuficiente, duplicidade, rollback e concorrência com PostgreSQL real em ambiente de teste | #10, #11, #14 |
| REF12 | Autorização | InvenTree módulos `users`, `company`, permissões de API | Spring Security e validação de vínculo com empresa em toda operação protegida; Company/Owner do InvenTree não equivalem a tenant SaaS | #7, #8 |

## 4. Aprofundamento sob demanda

Prioridade B: investigar na tarefa específica, sem assumir aprovação de novas funcionalidades.

| ID | Referência | Utilidade e limite |
|---|---|---|
| REF13 | StockYard `services.ts`, reconciliação (~914) | Recalcular saldo pelo histórico para detectar divergências; não confundir com contagem física nem sobrescrever saldo automaticamente. |
| REF14 | InvenTree `stock/models.py`, `stocktake()` e `PartStocktake` | Estudar contagem e rastreabilidade. Definir tratamento de movimentações ocorridas após a contagem; não presumir que exista um fluxo completo idêntico ao nosso. |
| REF15 | InvenTree serializers, validações e tratamento de exceções | Inspirar contratos REST, DTOs, Bean Validation e respostas de erro consistentes; não copiar arquitetura Django. Card #3. |
| REF16 | InvenTree modelos de categorias e unidades | Estudar integridade e relações; evitar árvores e conversões de unidade sem necessidade. |
| REF17 | StockYard indicadores e InvenTree consultas agregadas | Dashboard com movimentos confirmados, estoque baixo e zerado; evitar somar unidades incompatíveis ou confundir perdas com vendas. Card #13. |
| REF18 | Interfaces dos dois projetos | Investigar filtros, detalhes, estados de erro e fluxos úteis quando necessário; preservar design e componentes Angular do NoEstoque. |

## 5. Conhecimentos reservados para versões futuras

Prioridade C: estudar somente quando o escopo justificar, sem implementação na V1 por causa deste catálogo.

| Conhecimento | Origem | Observação |
|---|---|---|
| Lotes, validade, números de série | Ambos | Requer rastreabilidade por unidade/lote e novas regras. |
| Reservas e estoque bloqueado | StockYard; alocações InvenTree | Exige distinção entre saldo físico e disponível. |
| Transferências e múltiplos locais | Ambos | Fora do modelo de local único da V1. |
| Fornecedores e pedidos de compra | Ambos | InvenTree `company` e `order`, relação SupplierPart; recebimento parcial é referência futura. |
| Custo médio ponderado | StockYard | Fórmulas precisam revisão de precisão, ajustes, estornos e trânsito. |
| Reposição e cobertura | StockYard | Indicadores descritivos não equivalem a previsão por IA. |
| BOM e produção | InvenTree `build` e `part` | Potencial para negócios com receitas e insumos; fora do MVP. |
| Plugins, filas e múltiplos bancos | InvenTree | Não trazer infraestrutura complexa antecipadamente. |

## 6. O que não reproduzir

- StockYard: seleção de perfil por `?as=` em `src/domain/api.ts` (~20–25), confiança no cliente, persistência local como banco oficial, ausência de isolamento real entre usuários e empresas.
- StockYard: idempotência sem comparação adequada de payload, concorrência entre abas sem garantia, uso de números de ponto flutuante e falhas silenciosas de persistência.
- StockYard: proibição de autoaprovação não deve substituir a regra do gerente no PRD v0.6.
- InvenTree: retirada parcial por limitação automática à quantidade disponível não deve ser importada sem decisão explícita. Proposta NoEstoque: rejeitar solicitação integral insuficiente.
- InvenTree: instalação dinâmica de plugins, scripts de instalação e configurações de desenvolvimento expostas; auditoria anterior apontou riscos condicionais de execução, logging de credenciais e cadeia de dependências.
- Ambos: não copiar permissões, interfaces, dependências ou regras incompatíveis com o nosso produto.

A análise anterior foi estática e preliminar. Não comprova ausência de malware, vulnerabilidades ou problemas de licença em todos os arquivos. Não houve validação de execução ou desempenho nesta consolidação.

## 7. Caso prático: saída de estoque

1. Selecionar card #11 e consultar RN05 e regras de movimentação do PRD.
2. Pedir ao Codex investigação local de REF01, REF04, REF05 e REF06, sem instalar ou executar o projeto de origem.
3. Solicitar relatório com commit, caminhos, linhas, algoritmo, limitações, licença, alternativas para Java e testes sugeridos.
4. Enviar o relatório à conversa de desenvolvimento do NoEstoque junto com o contexto atual da tarefa.
5. Avaliar proposta: autorização da empresa, quantidade válida, idempotência, bloqueio do saldo, revalidação, gravação da movimentação e atualização do saldo na mesma transação.
6. Aprovar a estratégia antes de alterar arquivos; implementar incrementalmente e testar.
7. Exemplo de aceitação: saldo 10, duas retiradas simultâneas de 7, apenas uma confirma; saldo final 3 e uma movimentação confirmada.
8. Registrar decisão, origem efetivamente usada, testes executados, commit e atualização do Trello.

## 8. Licenciamento e autoria

Segundo a licença MIT, é permitido usar, modificar e comercializar o software, preservando o aviso de copyright e a licença em cópias ou porções substanciais reutilizadas. A licença não fornece garantia. Referência: [Open Source Initiative — MIT](https://opensource.org/license/mit).

Titulares identificados anteriormente: StockYard — Copyright (c) 2026 SDLC Corp; InvenTree — Copyright (c) 2017 - InvenTree Developers. Confirmar os textos originais no commit efetivamente utilizado.

Distinguir estudo conceitual, implementação independente e adaptação de código. Traduzir código substancial para outra linguagem não elimina as obrigações da licença. Se houver reaproveitamento de código, preservar os avisos originais e manter os textos completos em `licenses/`, com registro em `THIRD_PARTY_NOTICES.md`; os avisos devem acompanhar as cópias distribuídas pertinentes. Verificar separadamente imagens, fontes, dependências e outros componentes. Não declarar código incorporado enquanto ele não existir no destino.

## 9. Registro de aproveitamento efetivo

Preencher a cada implementação, sem confundir intenção com entrega:

| REF | Card | Origem/commit/arquivo/linhas | Tipo de uso | Arquivo destino | Licença/aviso | Testes | Commit NoEstoque |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — |

Tipos sugeridos: estudo conceitual; implementação independente; adaptação de código; cópia autorizada. Status sugeridos: catalogado; em investigação; aprovado; implementado; validado; descartado.

Todos os itens deste catálogo começam como catalogados. Não há afirmação de código incorporado ou de testes executados.

## 10. Documentos relacionados

- `../produto/PRD.md` — escopo e regras oficiais.
- `DIRETRIZES_ENGENHARIA.md` — padrões técnicos.
- `GUIA_PESQUISA_E_ADAPTACAO_OPEN_SOURCE.md` — procedimento e prompts.
- `REGRAS_DE_NEGOCIO.md` — regras e critérios de aceitação.
- `MOTOR_DE_ESTOQUE.md` — proposta do motor.
- `MODELAGEM_DE_DADOS.md` — proposta de persistência.

Manter os relatórios completos como evidências de estudo quando disponíveis; este catálogo não os substitui. Atualizar referências e prioridades conforme decisões da equipe, sem alterar silenciosamente o PRD.


## 11. Aproveitamento efetivo — Card #21

Data: 08/12/2026
Responsável: Daniel

### Revisões consultadas

- StockYard-MVP: a46187cf50825dae908822270553321075920bbb
- InvenTree: 819231c342e2631defbb687fbde0532a07f0b134

### Referências aplicadas

| REF | Origem e evidência | Aproveitamento | Arquivo destino |
|---|---|---|---|
| REF01 | StockYard, api.ts:71–80 e services.ts:505–522 | Separação entre interface e validações | movimentacao.utils.ts |
| REF02 | StockYard, services.ts:300–315 | Validação e mensagem de saldo insuficiente | movimentacao.utils.ts |
| REF06 | StockYard, StockOperations.tsx:24–49; InvenTree, ApiForm.tsx:825–867 | Preparação do bloqueio de ações durante envio | movimentacoes.ts |
| REF11 | StockYard, services.test.ts:20–35 | Cenários de validação de saldo insuficiente | movimentacao.utils.spec.ts |
| REF18 | StockYard, common.tsx:91–108 e StockOperations.tsx:90–103 | Busca, seleção, unidade e saldo | movimentacoes.ts e movimentacoes.html |
| REF18 | InvenTree, ApiForm.tsx:409–416, 550–625 e 825–867 | Estados de envio e feedback | movimentacoes.ts e movimentacoes.html |

### Licenciamento

Projetos de origem sob licença MIT conforme análise local.

Tipo de uso: estudo conceitual e implementação independente.
Nenhum código protegido foi incorporado diretamente.

### Validação

52 novos testes automatizados aprovados.
Total do frontend: 141 testes aprovados.

A REF06 foi aproveitada parcialmente.
Idempotência persistente e tratamento de respostas incertas
permanecem pendentes da integração com o backend.

Commit: mesma entrega Git que introduz este registro.

## 12. Aproveitamento efetivo — Card #22

Data: 09–10/12/2026
Responsável: Daniel

### Revisões consultadas

- StockYard-MVP: a46187cf50825dae908822270553321075920bbb
- InvenTree: 819231c342e2631defbb687fbde0532a07f0b134

### Referências aplicadas

| REF | Origem e evidência | Aproveitamento | Destino |
|---|---|---|---|
| REF08 | StockYard, services.ts:551–597 | Estados, permissões e validação de decisões | aprovacao.utils.ts |
| REF09 | StockYard, services.ts:584–596 e AuditTrail.tsx:5–40 | Autoria, histórico e rastreabilidade | aprovacao.models.ts e aprovacoes |
| REF14 | InvenTree, StockForms.tsx:1695–1735 e 2068–2085 | Comparação entre saldo e contagem física | conferencia |
| REF18 | StockYard, Approvals.tsx:14–83 | Fila, filtros, detalhes e revisão | aprovacoes |
| REF18 | InvenTree, ApiForm.tsx:409–416, 607–625 e 825–867 | Bloqueio de ações e feedback | conferencia e aprovacoes |

### Padrões não incorporados

- Atualização direta do saldo durante a contagem.
- Proibição de autoaprovação incompatível com o PRD.
- Persistência local como fonte oficial.
- Ajustes automáticos sem revalidação.
- Permissões controladas exclusivamente pelo cliente.

### Licenciamento

Ambos os projetos apresentam licença MIT nas revisões estudadas.

Tipo de uso: estudo conceitual e implementação independente.
Nenhum código externo foi incorporado diretamente.

### Validação

- 134 novos testes automatizados no card #22.
- Total do frontend: 275/275 testes aprovados.
- Conferência: 11/11 verificações manuais.
- Aprovações: 11/11 verificações manuais.

### Commits

- f16bfe4 — Fundação das regras.
- 08da405 — Conferência e ocorrências.
- Aprovações: mesma entrega Git que introduz este registro.

Persistência, autorização real, reconciliação,
atomicidade e idempotência permanecem pendentes.