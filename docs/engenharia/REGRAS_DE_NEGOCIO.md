# NoEstoque — Regras de negócio

**Versão:** 0.1 | **Data:** 01/12/2026  
**Status:** consolidação do PRD v0.6 e propostas para revisão da equipe.

## 1. Finalidade e autoridade

Este documento transforma requisitos do produto em comportamentos verificáveis e critérios de teste. O PRD v0.6 (`../produto/PRD.md`) prevalece em caso de divergência. Os fluxos e a navegação anteriores precisam ser atualizados para refletir o gerente opcional. Este documento não amplia o MVP nem aprova decisões pendentes.

Classificação: **Oficial** = definido no PRD; **Proposta** = garantia complementar a discutir; **Pendente** = decisão funcional ainda aberta. Os critérios adicionais abaixo são cenários de teste propostos, não resultados de testes executados.

## 2. Regras oficiais de integridade

| ID original | Regra oficial | Critério de aceitação verificável | Origem |
|---|---|---|---|
| RN01 | SKU único dentro do negócio. | Segundo cadastro com o mesmo SKU na mesma empresa é recusado; outra empresa pode usar o SKU. | RF01, CA02 |
| RN02 | Saldo inicial zero; estoque inicial por entrada. | Criar produto resulta em zero; entrada de 10 resulta em 10 e histórico. | RF01, CA01, CA03 |
| RN03 | Quantidade positiva e compatível com unidade e precisão. | Recusar zero, negativo e fração incompatível; preservar exatamente 0,250 kg quando permitido. Limite decimal ainda em revisão. | RF01/RF02, CA02/CA04 |
| RN04 | Estoque mínimo maior ou igual a zero. | Aceitar zero e recusar mínimo negativo. | RF01/RF06 |
| RN05 | Saída não gera saldo negativo, inclusive simultaneamente. | Saldo 10, duas saídas concorrentes de 7: somente uma confirma; saldo 3. Saída acima do saldo não altera dados. | RF02, CA05 |
| RN06 | Somente movimentações confirmadas alteram saldo. | Proposta pendente ou rejeitada mantém saldo; aprovação válida gera uma operação. | RF04/RF05, CA08 |
| RN07 | Reenvio da mesma operação não duplica movimentações. | Repetir a mesma solicitação de entrada de 10 não gera saldo 20 nem segundo registro. | RF02, CA06 |
| RN08 | Movimentação confirmada é preservada; correção rastreável. | Correção mantém original e registra vínculo quando aplicável, autor e motivo. | RF03, CA07 |
| RN09 | Unidade imutável após movimentações; inativo preserva histórico. | Recusar mudança de unidade após entrada; histórico permanece após inativação. | RF01/RF03 |
| RN10 | Aprovação revalida dados e registra responsável e data, inclusive aprovação própria do gerente. | Gerente aprova ocorrência própria válida uma vez, com identificação no relatório; saldo insuficiente impede confirmação. | RF04/RF05/RF10, CA09/CA17/CA18 |

## 3. Catálogo e saldo — requisitos oficiais complementares

Identificadores RF abaixo pertencem ao PRD, não são novas RN oficiais.

- **RF01:** cadastrar nome, SKU, unidade, mínimo, situação e datas; listar, buscar e editar cadastro. Saldo não é editável pelo formulário. Produto inativo não aceita movimentações comuns. Exigir saldo zero e ausência de pendências para inativar é proposta original ainda a confirmar.
- **RF01/RN03:** unidade e peça inteiras; kg, litro e metro fracionáveis, com limite de três casas decimais proposto. Recusar precisão excedente sem arredondamento silencioso. Conversões entre unidades fora do MVP.
- **RF06:** saldo zero = zerado; saldo positivo menor ou igual ao mínimo = baixo; saldo acima do mínimo = adequado. Exemplo: mínimo 5, saldo 5 é baixo; saldo 0 é zerado. Alertas internos, sem notificações externas no MVP.

## 4. Movimentações e correções

**RF02/RF03 — Oficial.** Registrar produto, tipo, quantidade positiva, motivo, data/hora de ocorrência, data/hora de registro e usuário. Distinguir recebimento, venda, uso interno, perda, avaria, devolução e ajuste. Devolução de cliente e devolução ao fornecedor têm direções distintas. A classificação não pode servir para contornar aprovação exigida.

| Cenário de teste | Resultado esperado |
|---|---|
| Entrada 10, saída 3 | Saldo 7 e histórico correspondente (CA03). |
| Saída 8 com saldo 7 | Recusa sem mudança de saldo ou movimentação confirmada (CA05). |
| Resposta de rede incerta | Permitir consultar resultado; não mostrar sucesso falso nem duplicar operação (CA06/CA12). |
| Correção de lançamento | Preservar original, autoria e motivo; fluxo exato de correção pendente (CA07). |

## 5. Contagem física e aprovações

**RF04/RF05/RF10 — Oficial.** Registrar contagem não altera saldo. Comparar quantidade contada com saldo de referência. Funcionário propõe ajuste; gerente ou dono decide. Revalidar saldo e considerar movimentos posteriores antes de confirmar. O método de conciliação permanece pendente.

| Estado | Efeito |
|---|---|
| Pendente | Nenhuma alteração no saldo. |
| Aprovada | Após revalidação, uma única movimentação confirmada. |
| Rejeitada | Preservar proposta e decisão; saldo inalterado. |

Exemplo CA09: saldo de referência 10, contagem 8, saída posterior 3. Não sobrescrever automaticamente o saldo atual com 8. A conciliação precisa considerar a saída posterior; algoritmo e tratamento de conflitos serão definidos antes da implementação.

Gerente pode aprovar ocorrência própria sem segunda aprovação do dono. Exibir no relatório “Registrado e aprovado pela mesma pessoa”. A abrangência da aprovação obrigatória para perdas, avarias e devoluções ainda está em revisão. Não importar a proibição de autoaprovação do StockYard.

Relatório interno do dono: filtros por período e gerente, produto, tipo, quantidade, motivo, autor, decisor, datas/horários e efeito no saldo. Vincular ocorrência, decisão e movimentação; rejeição sem efeito. Sem envio automático por e-mail ou WhatsApp (CA17–CA19).

## 6. Permissões e isolamento

**RF08 — Oficial.** Gerente opcional; negócio sem gerente funciona normalmente. Verificar permissões no backend, não apenas ocultar controles na interface. Desativar acesso preserva autoria e histórico.

| Operação | Funcionário | Gerente | Dono |
|---|---|---|---|
| Consultar produtos, alertas e histórico operacional | Sim | Sim | Sim |
| Cadastro e edição básicos | Em revisão | Pendente | Sim |
| Entradas/saídas comuns, contagem e proposta | Sim | Sim | Sim |
| Perdas, avarias e devoluções | Propor; abrangência em revisão | Registrar/aprovar | Confirmar |
| Aprovar/rejeitar propostas | Não | Sim | Sim |
| Aprovar ocorrência própria do gerente | Não | Sim, rastreável | Sim |
| Alterar mínimo/inativar produto | Não | Pendente | Sim |
| Criar/desativar funcionário | Não | Sim | Sim |
| Nomear/remover gerente | Não | Não | Sim |
| Elevar próprio perfil ou alterar dono | Não | Não | Não se aplica |
| Configurações da empresa | Não | Não | Sim |
| Análises completas | Não; subconjunto pendente | Pendente | Sim |
| Relatório de aprovações | Não previsto | Pendente | Sim |

Testes CA11/CA15/CA16/CA19: acesso direto à API não contorna permissões; gerente não eleva perfil; desativação mantém autoria; dono opera sem gerente. Isolamento entre empresas é requisito antes de disponibilização SaaS: nenhuma consulta ou operação deve expor dados de outra empresa. Estratégia técnica a definir na modelagem e TRD.

## 7. Indicadores

**RF06/RF07 — Oficial.** Dashboard descritivo com entradas e saídas por período, produtos com maior quantidade de saídas por venda, baixo/zero, última movimentação e produtos sem movimentação no período. Usar apenas movimentações confirmadas e filtros aplicáveis. Não confundir venda com perda ou uso interno; não somar nem comparar unidades incompatíveis como equivalentes. Ausência de movimento não prova ausência de demanda.

CA10: com mínimo 5 e saldo 5, produto aparece como baixo; perda não entra no ranking de vendas; proposta pendente não altera indicador de saldo. Catálogo e dashboard devem apresentar a mesma classificação.

## 8. Propostas de engenharia extraídas das referências

Todas as propostas abaixo aguardam alinhamento técnico. Elas sustentam regras existentes e não criam novos módulos no MVP.

| ID complementar | Garantia proposta | Referência e adaptação | Teste proposto |
|---|---|---|---|
| ENG-RN01 | Centralizar mudanças de saldo em um único serviço de domínio. | StockYard `src/domain/services.ts`, `postStock()`; adaptar para Java, não copiar persistência local. | Cadastro, aprovação e API não conseguem alterar saldo fora do fluxo autorizado. |
| ENG-RN02 | Saldo, movimento e decisão pertinente persistem atomicamente. | StockYard usa cópia transacional local; InvenTree usa transações reais. Adaptar para Spring/PostgreSQL. | Falha entre gravações desfaz toda a operação. |
| ENG-RN03 | Revalidar saldo sob controle de concorrência. | InvenTree `stock/models.py`, `lock_quantity()` (3338–3367 na revisão analisada), `select_for_update()`. Avaliar bloqueio JPA. | Duas saídas concorrentes de 7 sobre saldo 10 confirmam somente uma. |
| ENG-RN04 | Idempotência persistente com escopo e verificação do conteúdo. | StockYard `postStock()` demonstra chave de repetição, mas não garante equivalência do payload nem concorrência de banco. | Mesma chave e conteúdo retorna resultado original; mesma chave com conteúdo diferente é recusada; concorrência não duplica. |
| ENG-RN05 | Separar cadastro, saldo e histórico. | InvenTree separa `Part` e `StockItem`; StockYard separa saldo e ledger. Simplificar para um local por empresa no MVP. | Editar nome não altera saldo nem apaga histórico. |
| ENG-RN06 | Precisão decimal e restrições de integridade no banco. | InvenTree usa campos decimais; evitar aritmética binária do StockYard. Avaliar BigDecimal/NUMERIC e restrições. | Operações fracionárias mantêm precisão e saldo negativo é recusado. |
| ENG-RN07 | Correção por movimento compensatório vinculado. | StockYard possui estorno por deltas inversos. Avaliar regras de saldo, autorização e vínculo; não aprovar fluxo automaticamente. | Correção válida preserva original; correção que geraria negativo é recusada. |
| ENG-RN08 | Verificação de consistência entre histórico e saldo. | StockYard reconstrói saldo pelo ledger; não confundir com contagem física. | Divergência simulada é detectada e reportada sem ajuste automático. |
| ENG-RN09 | Classificação única de estoque e fonte consistente de dados. | Relatórios comparativos identificaram mocks separados e diferença entre `<` e `<=` no NoEstoque. | Catálogo e dashboard classificam saldo igual ao mínimo como baixo. |

## 9. Decisões pendentes

- Unidades aceitas e precisão de três casas; normalização de SKU (maiúsculas/minúsculas e espaços).
- Cadastro/edição pelo funcionário; permissões restantes do gerente e indicadores por perfil.
- Exigência de aprovação para cada tipo de perda, avaria e devolução; tratamento de devolução danificada.
- Inativação com saldo zero e sem pendências; eventual reativação.
- Fluxo de correção, autorização e conciliação de contagem após movimentos posteriores.
- Estratégia de isolamento, transações, bloqueios, idempotência e contratos de erro no TRD.
- Metas de desempenho e dispositivos de referência.

Resolver antes de implementar as funcionalidades correspondentes. Registrar decisão, motivo e impacto no PRD e demais documentos afetados.

## 10. Limites e referências

Não incluir automaticamente reservas, bloqueios comerciais, múltiplos depósitos, transferências, lotes, validade, seriais, compras completas, custos, previsão ou produção. O saldo disponível com reservas do StockYard não é uma regra oficial do MVP. Não importar retirada parcial silenciosa do InvenTree: o PRD exige recusa da saída acima do saldo.

Fontes: PRD NoEstoque v0.6, seções 2–10; relatórios locais do Codex StockYard-MVP (HEAD `a46187cf50825dae908822270553321075920bbb`) e InvenTree etapa 2 (HEAD `819231c342e2631defbb687fbde0532a07f0b134`). Ambos MIT conforme licenças locais examinadas anteriormente. Relatórios são análises estáticas, não comprovação de execução, segurança integral ou testes aprovados. Revalidar arquivos e licenças antes de adaptar código; preservar avisos MIT quando houver reutilização de código protegido.

Próximos documentos: `MOTOR_DE_ESTOQUE.md`, `MODELAGEM_DE_DADOS.md` e `REFERENCIAS_OPEN_SOURCE.md`. Nenhuma implementação ou alteração de escopo é autorizada apenas por este documento.
