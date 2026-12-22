# NoEstoque — Modelagem de dados

**Versão:** 0.1 | **Data:** 01/12/2026  
**Status:** proposta conceitual para alinhamento da equipe; não implementada.

## 1. Objetivo e autoridade

Planejar a persistência em PostgreSQL, com Java/Spring Boot, preservando as regras do PRD v0.6. Este documento não é uma migration, um schema definitivo ou autorização para ampliar o MVP.

Referências internas: [PRD](../produto/PRD.md), [Regras de negócio](REGRAS_DE_NEGOCIO.md), [Motor de estoque](MOTOR_DE_ESTOQUE.md) e [Diretrizes de engenharia](DIRETRIZES_ENGENHARIA.md). Em caso de conflito, prevalece o PRD. Os nomes de tabelas, tipos, cardinalidades e estratégias técnicas abaixo são propostas.

## 2. Princípios

- Separar cadastro, saldo atual e histórico confirmado.
- Manter um único local de estoque por negócio na V1; não implementar múltiplos depósitos.
- Preparar o escopo por empresa desde a fundação, sem antecipar cobrança ou administração SaaS completa. Isolamento efetivo é obrigatório antes da disponibilização a várias empresas.
- Alterar saldo exclusivamente pelo motor de estoque, em transação com o histórico correspondente.
- Preservar autoria, decisões e histórico após inativação de produtos e acessos.
- Usar precisão decimal exata, chaves estrangeiras, restrições e migrations versionadas.

## 3. Entidades propostas

| Entidade / tabela sugerida | Finalidade | Campos conceituais principais |
|---|---|---|
| Empresa / organizations | Delimitar o negócio | id, nome, situação, datas |
| Usuário / users | Identidade individual | id, identificador de login, nome, credencial protegida ou referência ao provedor, situação, datas |
| Vínculo / organization_members | Acesso de um usuário a uma empresa | id, empresa_id, usuario_id, perfil, situação, datas |
| Configuração / organization_settings | Personalização do negócio | empresa_id, tema, referência ao logo, datas |
| Categoria / categories | Classificação do catálogo, conforme planejamento | id, empresa_id, nome, situação |
| Unidade / units | Unidade e política de precisão | id, código, nome, fracionável, escala permitida |
| Produto / products | Cadastro independente do saldo | id, empresa_id, categoria_id opcional, unidade_id, SKU, nome, mínimo, situação, datas |
| Saldo / inventory_balances | Quantidade atual | empresa_id, produto_id, quantidade, atualizado_em |
| Movimentação / stock_movements | Histórico confirmado | id, empresa_id, produto_id, autor_vinculo_id, tipo, quantidade, delta, motivo, saldo_anterior, saldo_posterior, ocorrido_em, registrado_em, referência de correção opcional |
| Contagem / stock_counts | Registro de conferência física | id, empresa_id, produto_id, autor_vinculo_id, quantidade_contada, saldo_referencia, referência temporal ou versão do saldo, data, motivo quando aplicável |
| Solicitação / approval_requests | Ocorrência proposta e decisão | id, empresa_id, produto_id, autor_vinculo_id, tipo, quantidade proposta, motivo, contagem_id opcional, estado, decisor_vinculo_id, decidido_em, justificativa, movimento_id opcional |
| Idempotência / idempotency_keys | Impedir efeitos duplicados | empresa_id, escopo da operação, chave, identificação do conteúdo, resultado confirmado, datas |
| Auditoria / audit_logs | Rastrear alterações administrativas e decisões relevantes | id, empresa_id, ator_vinculo_id, ação, entidade, entidade_id, data, dados mínimos necessários |

A tabela de unidades pode ser um catálogo global controlado ou por empresa; decidir antes das migrations. Categorias e configurações seguem o planejamento existente, sem introduzir novos módulos. Um movimento por produto é a opção inicial simples; avaliar cabeçalho e itens apenas se o contrato exigir operações multiproduto. A necessidade de tabela de localização explícita deve ser alinhada com o backlog: se adotada, limitar a um local por empresa na V1.

## 4. Relacionamentos conceituais

```mermaid
erDiagram
    EMPRESA ||--o{ VINCULO : possui
    USUARIO ||--o{ VINCULO : participa
    EMPRESA ||--o{ PRODUTO : cadastra
    EMPRESA ||--o| CONFIGURACAO : configura
    EMPRESA ||--o{ CATEGORIA : organiza
    CATEGORIA o|--o{ PRODUTO : classifica
    UNIDADE ||--o{ PRODUTO : mede
    PRODUTO ||--|| SALDO : possui
    PRODUTO ||--o{ MOVIMENTACAO : registra
    PRODUTO ||--o{ CONTAGEM : confere
    PRODUTO ||--o{ SOLICITACAO : envolve
    VINCULO ||--o{ MOVIMENTACAO : registra
    VINCULO ||--o{ CONTAGEM : realiza
    VINCULO ||--o{ SOLICITACAO : solicita
    VINCULO o|--o{ SOLICITACAO : decide
    CONTAGEM o|--o{ SOLICITACAO : fundamenta
    SOLICITACAO o|--o| MOVIMENTACAO : confirma
    EMPRESA ||--o{ IDEMPOTENCIA : delimita
    EMPRESA ||--o{ AUDITORIA : delimita
```

O diagrama é lógico, não DDL. Cada entidade operacional deve pertencer à mesma empresa de suas referências. Uma solicitação aprovada com efeito de estoque gera exatamente uma movimentação; pendente ou rejeitada não gera movimento. Contagem sem divergência pode existir sem solicitação ou movimento. A política para reapresentar ajustes deve ser definida antes da implementação.

## 5. Exemplo prático: produto e saldo

| Registro | Exemplo ilustrativo |
|---|---|
| Produto | Café 500g, SKU CAF-001, unidade peça, mínimo 5 |
| Saldo | 7 unidades |
| Movimento 1 | Entrada 10; saldo 0 → 10 |
| Movimento 2 | Saída 3; saldo 10 → 7 |

Editar o nome do café não modifica seu saldo. Uma nova saída de 8 deve ser recusada. O histórico permite explicar o saldo atual sem depender do formulário de cadastro.

## 6. Integridade e tipos de dados

| Garantia | Proposta de implementação | Regra relacionada |
|---|---|---|
| SKU único por negócio | UNIQUE (empresa_id, sku_normalizado); definir normalização antes | RN01 |
| Saldo inicial zero | Criar produto e saldo zero atomicamente | RN02 |
| Quantidade válida | BigDecimal em Java e NUMERIC no PostgreSQL; validar escala e unidade antes da gravação | RN03 |
| Mínimo não negativo | CHECK (estoque_minimo >= 0) e NOT NULL | RN04 |
| Saldo não negativo | CHECK (quantidade >= 0), NOT NULL, transação e controle de concorrência | RN05 |
| Um saldo por produto | UNIQUE (empresa_id, produto_id) | RN02/RN05 |
| Confirmação única | Restrição única no vínculo entre aprovação e movimento, quando existente | RN06/RN10 |
| Repetição segura | Chave única persistente por empresa e escopo; verificar conteúdo e autorização | RN07 |
| Histórico preservado | Restringir alterações/exclusões, referências protegidas, correção rastreável | RN08/RN09 |
| Unidade imutável após movimento | Validação transacional no serviço; não depender apenas de FK | RN09 |
| Decisão rastreável | Estado, autor, decisor, data e vínculo ao movimento | RN10 |

Proposta inicial para quantidades: NUMERIC(19,3), sujeita à confirmação da precisão e limites do PRD. PostgreSQL pode arredondar valores ao gravar em NUMERIC com escala fixa: rejeitar excesso de casas antes da persistência, sem arredondamento silencioso. Não usar float/double para quantidades. Datas de registro e decisão devem ser geradas pelo servidor; distinguir data da ocorrência informada pelo usuário. Avaliar TIMESTAMPTZ e UTC, com apresentação no fuso do negócio.

IDs estáveis (UUID ou bigint) são alternativas a decidir. Não usar SKU como chave primária. Definir campos obrigatórios, tamanhos, estados permitidos e limites numéricos no schema definitivo.

## 7. Empresas, usuários e permissões

O vínculo usuário–empresa concentra perfil e situação de acesso. Perfis iniciais: OWNER, MANAGER e EMPLOYEE, nomes técnicos propostos para dono, gerente e funcionário. Gerente é opcional. Não criar editor genérico de permissões sem necessidade.

- Validar empresa e vínculo ativo em toda operação protegida.
- Não confiar em empresa_id ou perfil fornecido pelo frontend como prova de autorização.
- Usar FKs compostas ou mecanismo equivalente para impedir relações cruzadas entre empresas; filtros de consulta e testes de isolamento continuam obrigatórios.
- Gerente pode criar/desativar funcionários e aprovar ocorrência própria com rastreabilidade; não pode nomear gerente, elevar perfil ou alterar dono.
- Desativar vínculo não apaga identidade histórica. Definir política de exclusão e retenção compatível com privacidade.
- Credenciais nunca em texto puro; se autenticação local for adotada, usar hash de senha apropriado via Spring Security. Não armazenar tokens, senhas ou segredos em auditoria.

Autenticação e recuperação implementadas no card #07 em 13/12/2026: ver
[AUTENTICACAO.md](AUTENTICACAO.md). As migrations V1–V5 existentes foram preservadas;
V6 normaliza e-mail (único), adiciona `users.credential_version`,
`organization_members.active`, restringe os três perfis e cria
`password_reset_tokens` com hash SHA-256, usuário e expiração. Sessão é mantida
no servidor; usuário/vínculo são revalidados. Múltiplos vínculos ativos não são
selecionados arbitrariamente no login. Gestão de membros/convites e eventual RLS
continuam pendentes no card #08. As demais seções conceituais deste documento
não representam implementação automática de outros domínios.

## 8. Contagens e aprovações

A contagem preserva quantidade observada, saldo de referência, autor e momento. Não sobrescreve saldo. O método de conciliação após movimentações posteriores permanece pendente no PRD.

Exemplo: saldo de referência 10, contagem 8, saída posterior 3. O saldo atual é 7 antes do ajuste; não gravar automaticamente 8. A aprovação precisa revalidar a referência e aplicar o método de conciliação que a equipe aprovar.

Estados propostos conforme fluxo: PENDING, APPROVED, REJECTED. Decisão, movimento, saldo e resultado idempotente devem ser persistidos atomicamente quando a aprovação produz efeito. Rejeição preserva decisão e não altera saldo. A igualdade entre autor e decisor é permitida para o gerente autorizado; o relatório do dono deve destacá-la. Não importar a proibição de autoaprovação do StockYard.

## 9. Concorrência, histórico e auditoria

Avaliar bloqueio pessimista JPA e transação Spring/PostgreSQL conforme MOTOR_DE_ESTOQUE.md. Bloquear saldo e demais registros necessários em ordem consistente, revalidar estado e gravar tudo atomicamente. Restrição de saldo não negativo é proteção adicional, não substitui o fluxo transacional.

Movimentos confirmados constituem histórico operacional. Auditoria registra eventos administrativos e decisões relevantes; não substitui o histórico nem garante, por si só, inviolabilidade. Correções por movimento compensatório vinculado são proposta, com autorização e efeitos ainda a definir. Evitar exclusão em cascata de histórico. Definir retenção, backups e teste de restauração antes do uso externo.

## 10. Consultas e índices iniciais

Propor índices para SKU por empresa, produtos por situação, histórico por empresa/produto/data, movimentos por empresa/tipo/data e solicitações por empresa/estado/data. Índices de FKs e filtros devem ser revisados conforme consultas reais; não indexar indiscriminadamente.

Dashboard usa saldo e mínimo para classificação (zero, positivo até o mínimo, acima do mínimo), movimentos confirmados para entradas/saídas e vendas, e histórico para última movimentação. Não somar quantidades de unidades incompatíveis. Não criar tabelas de métricas duplicadas na V1 sem evidência de necessidade. O relatório de aprovações deriva das solicitações, autores, decisores e movimentos associados.

## 11. Aproveitamento dos projetos de referência

| Origem | Evidência dos relatórios locais | Adaptação proposta |
|---|---|---|
| InvenTree | `part/models.py`, entidade Part; `stock/models.py`, StockItem | Separar catálogo e saldo; não importar lotes, séries ou múltiplos locais |
| InvenTree | `stock/models.py`, lock_quantity(), linhas 3338–3367 na revisão analisada | Controle de concorrência em PostgreSQL/JPA |
| InvenTree | PartStocktake e StockItem.stocktake() | Estudar registro de conferência; não confundir fotografia agregada com fluxo completo de aprovação |
| InvenTree | Campos decimais e relações entre entidades | BigDecimal, NUMERIC, FKs e restrições adequadas ao NoEstoque |
| StockYard | `src/domain/services.ts`, postStock() | Centralizar persistência de saldo e movimento; substituir localStorage por transação real |
| StockYard | Idempotência e ledger no serviço de domínio | Chave persistente, equivalência do conteúdo, histórico e verificação de consistência |

Revisões analisadas: StockYard `a46187cf50825dae908822270553321075920bbb`; InvenTree `819231c342e2631defbb687fbde0532a07f0b134`. Fontes: relatórios estáticos locais anteriores, não nova inspeção dos repositórios. Revalidar os trechos com Codex quando a tarefa correspondente for iniciada. Ambos possuem licença MIT nas revisões examinadas; preservar avisos aplicáveis se reutilizar código protegido. Não importar a arquitetura completa nem copiar modelos automaticamente.

## 12. Sequência proposta de implementação

1. Alinhar schema e contratos com João, incluindo escopo de empresa, autenticação, unidades e IDs.
2. Configurar PostgreSQL e Flyway em ambiente de desenvolvimento e testes.
3. Criar migrations mínimas de empresa, catálogo e saldo; garantir primeira entrega funcional de cadastro/listagem integrada ao banco, conforme PRD. Não expor operações protegidas sem autorização adequada.
4. Implementar acessos e isolamento antes do uso por múltiplos usuários/empresas; estruturar motor, movimentos e idempotência em conjunto.
5. Implementar contagem, aprovações, auditoria e consultas do dashboard conforme dependências e backlog.
6. Validar migrations em banco vazio, integridade, concorrência, isolamento e recuperação de falhas.

A ordem exata deve ser conciliada com o Trello e o PRD; não representa mudança de tarefas aprovada. Usar Flyway como fonte de evolução do schema, sem depender de geração automática de tabelas em produção. Não alterar migrations já aplicadas em ambientes compartilhados; criar novas migrations.

## 13. Critérios de validação propostos

- Cadastro cria produto e saldo zero; falha em uma gravação desfaz ambas.
- SKU duplicado na mesma empresa é recusado; empresas diferentes podem ter o mesmo SKU.
- Relações e consultas entre empresas não autorizadas são recusadas.
- Saídas concorrentes de 7 com saldo 10 confirmam apenas uma; saldo final 3.
- Quantidades incompatíveis com unidade ou precisão são recusadas.
- Reenvio não cria movimento duplicado; chave reutilizada com conteúdo diferente é recusada.
- Falha entre saldo e histórico não deixa alteração parcial.
- Contagem pendente ou rejeitada não altera saldo; aprovação válida gera um único movimento.
- Aprovação própria do gerente é rastreável e aparece no relatório do dono.
- Inativação de acesso ou produto preserva autoria e histórico.
- Dashboard e catálogo apresentam a mesma classificação.
- Migrations executam em banco vazio; backup e restauração são validados antes do uso externo.

São testes planejados, não executados.

## 14. Pendências e evolução futura

Decidir com João: estratégia de tenant e login; IDs; normalização de SKU; catálogo de unidades; precisão e limites; categoria obrigatória ou opcional; localização explícita ou implícita; movimento único ou cabeçalho/itens; conciliação de contagem; correções; inativação/reativação; permissões pendentes; escopo e retenção de idempotência/auditoria; armazenamento de logo; contratos e índices definitivos.

Fora da V1: múltiplos depósitos, transferências, reservas, lotes, validade, seriais, fornecedores e compras completas, custos, produção e previsões. A estrutura pode evoluir por migrations futuras, sem criar tabelas especulativas agora.

Este documento deve ser revisado antes do schema físico e TRD. Nenhuma tabela, migration ou código foi criado por esta especificação.

## Implementação dos cards #10 e #11 — 22/12/2026

- V9 mantém locations e stock_balances, limita a um local ativo por empresa e
  valida o vínculo entre empresa, produto e local. O motor bloqueia o produto
  antes de ler o saldo com FOR UPDATE.
- V10 mantém stock_movements e adiciona occurred_at e request_key, única por
  empresa. A V1 registra um produto por operação. stock_movement_items usa
  movement_id como chave primária. A FK composta mantém produto e quantidade
  iguais aos campos originais. Cada novo item registra balance_before e
  balance_after. O preenchimento dos itens antigos conserva quantidades e
  deixa nulos os saldos e instantes de ocorrência desconhecidos.
- V11 no PostgreSQL bloqueia UPDATE e DELETE nas duas tabelas, inclusive
  operações em cascata que alterariam a autoria. Inative usuários e produtos.
  O banco de testes H2 não instala essas funções. O ambiente de execução deve
  restringir DDL e TRUNCATE ao administrador.
- A inserção do movimento, do item e a atualização do saldo compartilham
  a transação. Se falhar, a chave também fica disponível para nova tentativa.

## Card #12 — solicitações de estoque (V12)

approvals continua a guardar a decisão e os vínculos com empresa, produto,
autor e revisor. A chave request_key é única por empresa nesse fluxo.
approval_requests complementa cada aprovação de estoque com a unidade, o local,
a quantidade informada, o saldo de referência e o identificador do último
movimento do produto (zero se não houver). O vínculo com a decisão é 1:1.
As chaves compostas impedem associar produto ou movimento de outra empresa.

movement_id é único e pode ficar nulo em pendências, rejeições e contagens
sem diferença. LOSS reduz o saldo. COUNT_ADJUSTMENT registra o módulo da
diferença. Para reconstruir o efeito assinado use balance_after menos
balance_before em stock_movement_items. O histórico do #11 permanece imutável.

MANAGER recebe PRODUCT_READ, STOCK_HISTORY, STOCK_COUNT, PROPOSE_CHANGE e
APPROVE_CHANGE. O relatório de decisões permanece exclusivo do dono.

## Card #13 — leitura do dashboard (V13)

A permissão DASHBOARD_READ limita o painel completo ao dono. O índice
idx_dashboard_period combina empresa, data de registro e ID. A consulta
usa uma transação de leitura REPEATABLE_READ para manter saldos, indicadores
e movimentos recentes na mesma visão do banco. Não há tabela de métricas.

stock_movements e stock_movement_items alimentam os totais por produto e
unidade. A direção do ajuste de contagem vem da diferença entre os saldos.
Os tipos originais da V4 permitem classificar entradas e saídas anteriores
à V10 mesmo quando os saldos históricos forem nulos. Vendas exigem motivo
SALE explícito. O contrato HTTP está no STATUS_ATUAL, seção do card #13.

## Card #14 — auditoria e idempotência (V14)

A V14 estende audit_logs da V5 com membership_id, correlation_id e índice por
empresa e entidade. Não duplica objetos ou credenciais nos campos de valores.
O serviço grava eventos dentro da transação de negócio. A tabela permanece
sujeita às regras de remoção de empresa e usuário da V5.

idempotency_keys tem chave primária (organization_id, operation, request_key).
actor_id identifica o titular e entity_id referencia logicamente o resultado
em stock_movements ou approvals, conforme o escopo. A unicidade adicional por
empresa, operação e entidade evita duas chaves para o mesmo resultado.
Os próprios dados normalizados da entidade servem para comparar o pedido.
A migração importa as chaves disponíveis e decisões identificáveis. Movimentos
internos de aprovação pertencem à decisão. Não há expiração automática.

Catálogo, empresa e equipe têm auditoria, sem contrato novo de replay HTTP.
A idempotência cobre movimentações, propostas e decisões. O contrato de
reenvio está em MOTOR_DE_ESTOQUE.md.
