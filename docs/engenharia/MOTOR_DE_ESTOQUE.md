# NoEstoque — Motor de estoque

**Versão:** 0.1 | **Data:** 01/12/2026  
**Status:** proposta de especificação técnica para alinhamento da equipe; não implementada.

## 1. Objetivo e autoridade

Centralizar as alterações de saldo no backend Java/Spring Boot, garantindo consistência entre saldo, movimentações e decisões de aprovação. O PRD v0.6 (`../produto/PRD.md`) prevalece sobre esta proposta. Consultar também `REGRAS_DE_NEGOCIO.md`, `DIRETRIZES_ENGENHARIA.md` e `GUIA_PESQUISA_E_ADAPTACAO_OPEN_SOURCE.md`.

As regras oficiais RN01–RN10 continuam válidas. Nomes de classes, contratos, estratégia de bloqueio e persistência abaixo são propostas, não decisões definitivas nem funcionalidades existentes.

## 2. Escopo da V1

Um local de estoque por empresa. Saldo inicial zero. Toda alteração posterior deve decorrer de movimentação confirmada. Entradas, saídas, perdas, avarias, devoluções e ajustes de contagem seguem as permissões e aprovações do PRD.

Fora do escopo: reservas, saldo bloqueado, lotes, validade, transferências entre depósitos, custos, produção, compras completas e previsões. Não importar a fórmula de disponibilidade do StockYard com reservas e bloqueios para a V1.

## 3. Arquitetura proposta

```text
Angular — formulário e confirmação
        |
Spring REST Controller — DTO e autenticação
        |
Serviço de aplicação — autorização e classificação
        |
Motor de estoque — validação e transação
        |
PostgreSQL — saldo + movimentação + decisão + idempotência
        |
Resposta confirmada após commit
```

| Componente conceitual | Responsabilidade |
|---|---|
| StockMovementController | Receber requisição, validar formato, devolver contrato HTTP. |
| StockMovementService | Coordenar operação, permissões e fluxo de aprovação. |
| StockEngine | Aplicar regras de quantidade, direção e saldo em fluxo central. |
| InventoryBalanceRepository | Consultar e bloquear saldo no escopo da empresa. |
| StockMovementRepository | Persistir e consultar histórico confirmado. |
| ApprovalService | Registrar propostas e decisões; chamar o motor na confirmação. |
| IdempotencyRepository | Controlar repetição de solicitações de escrita. |

Não é obrigatório criar todas essas classes imediatamente. Um serviço transacional simples pode concentrar responsabilidades inicialmente, desde que não haja caminhos alternativos de alteração de saldo. Evitar microserviços, filas e plugins no MVP.

## 4. Contrato conceitual de operação

Entrada: identificador do produto, tipo e motivo, quantidade positiva, data/hora da ocorrência, chave de idempotência e referência à aprovação ou correção quando aplicável. Empresa e usuário são derivados do contexto autenticado e da associação autorizada, nunca aceitos como autoridade apenas por virem do cliente.

Saída confirmada: identificador da movimentação, produto, quantidade, tipo, saldo anterior e posterior, data de registro e resultado. Os campos exatos e endpoints serão definidos no contrato de API. Proposta pendente retorna estado pendente, não confirmação de movimento.

| Operação | Efeito no saldo confirmado |
|---|---|
| Recebimento/entrada comum | + quantidade |
| Venda/uso interno/saída comum | − quantidade |
| Perda/avaria | − quantidade quando confirmada conforme regra aplicável |
| Devolução de cliente | + quantidade quando apta a retornar ao estoque; tratamento de avaria pendente |
| Devolução ao fornecedor | − quantidade |
| Ajuste de contagem | Delta calculado e revalidado segundo método ainda a definir |
| Correção | Efeito compensatório proposto; fluxo e autorização pendentes |

O backend determina direção pelo tipo permitido. O cliente não fornece delta arbitrário. Quantidade zero ou negativa é inválida para movimentos comuns. Contagem física igual ao saldo pode ser registrada sem gerar movimento de quantidade zero.

## 5. Fluxo transacional

Proposta de sequência para uma operação que altera saldo:

1. Autenticar e autorizar usuário e empresa; validar formato e tipo.
2. Abrir transação de banco; reivindicar chave de idempotência com restrição única persistente.
3. Se a operação já foi confirmada, validar equivalência do conteúdo e autorização atual; devolver resultado original sem novo efeito.
4. Bloquear registros relevantes em ordem consistente, incluindo proposta quando aplicável e produto/saldo; verificar novamente situação do produto e estado da aprovação.
5. Validar unidade, precisão, quantidade, motivo, permissões e regras do tipo.
6. Ler saldo atualizado sob bloqueio; calcular novo saldo usando aritmética decimal exata.
7. Rejeitar integralmente se saldo resultante for negativo ou qualquer regra falhar.
8. Persistir saldo, movimento imutável, decisão pertinente, auditoria necessária e resultado idempotente na mesma transação.
9. Confirmar transação; só então responder sucesso ao cliente.

Se qualquer gravação falhar, desfazer todas as alterações da operação. Não capturar exceções e retornar sucesso dentro de uma transação inválida. Configurar rollback para as exceções relevantes do Spring e testar esse comportamento. Logs operacionais de falhas não devem ser confundidos com movimentos confirmados.

```text
Pseudocódigo (não executável)
executar(comando, contexto):
  autorizar(contexto, comando)
  emTransacao:
    repeticao = reivindicarOuConsultarChave(contexto, comando)
    se repeticao.confirmada: retornarResultadoOriginal(repeticao)
    bloquearRegistrosNecessariosEmOrdemConsistente()
    validarEstadoAtualERegras(comando, contexto)
    saldoAnterior = lerSaldoBloqueado()
    saldoNovo = saldoAnterior + deltaDeterminadoPeloMotor(comando)
    exigir(saldoNovo >= 0)
    gravarSaldoEMovimentoEDecisaoPertinente()
    gravarResultadoIdempotente()
  retornarResultadoAposCommit()
```

## 6. Concorrência e integridade (RN05, ENG-RN02/03/06)

Avaliar `@Transactional` com JPA/Hibernate e bloqueio pessimista de escrita (`PESSIMISTIC_WRITE`, equivalente conceitual a `SELECT FOR UPDATE`). O PostgreSQL deve ser a autoridade do saldo; não confiar em variável Angular, cache ou sincronização em memória Java.

Exemplo: Café 500g, saldo 10. A e B solicitam 7 simultaneamente. A bloqueia saldo, grava saída e confirma saldo 3. B aguarda, lê 3 e é rejeitado. Resultado: um movimento confirmado, saldo 3. A ordem dos vencedores não é garantida.

Propor criação do registro de saldo zero na mesma transação de cadastro do produto, unicidade por empresa/produto e restrição de saldo não negativo. Usar `BigDecimal` e `NUMERIC`, sem `double` para quantidades. Precisão final depende do PRD e da modelagem; três casas para unidades fracionáveis ainda é proposta. Validar excesso antes de persistir para evitar arredondamento silencioso.

Definir ordem global de bloqueios também para edição/inativação e aprovação, evitando corrida entre mudança de unidade, inativação e movimentação. Definir timeout e tratamento de deadlock; retries limitados apenas para falhas transitórias e com a mesma chave idempotente. Nunca repetir automaticamente uma recusa de negócio.

## 7. Idempotência (RN07, ENG-RN04)

Uma tentativa lógica recebe uma chave estável, reutilizada em caso de timeout ou resposta incerta. Nova operação intencional recebe nova chave.

Proposta: unicidade no banco por empresa, ator e escopo da operação mais chave; guardar representação canônica ou hash do conteúdo e referência ao resultado confirmado. Validar acesso também no replay. A escolha final de escopo, formato e retenção fica pendente.

- Mesma chave e conteúdo: devolver resultado original, sem novo movimento.
- Mesma chave e conteúdo diferente: conflito, sem alteração.
- Requisições simultâneas com mesma chave: restrição única e coordenação transacional impedem duplicação. Em conflito de inserção, resolver em transação válida, não continuar uma transação PostgreSQL abortada.
- Falha antes do commit: nenhuma alteração confirmada; tentativa pode ser repetida conforme contrato.
- Falha de rede após commit: consultar/repetir com a mesma chave; não criar nova saída.

O frontend deve bloquear cliques repetidos por usabilidade, mas a garantia é do backend. Persistência da chave e do resultado deve acompanhar o movimento atomicamente. Política de expiração não pode permitir replay tardio que duplique operação.

## 8. Aprovações e contagem (RN06/RN10)

Proposta pendente não altera saldo nem aparece como movimento confirmado. Rejeição preserva autoria, motivo e decisão, sem efeito no saldo. Aprovação autorizada revalida estado da proposta e saldo atual, registra decisor e data e confirma exatamente uma movimentação quando houver efeito de estoque. Duas aprovações concorrentes da mesma proposta não podem gerar duas movimentações.

Gerente pode aprovar ocorrência própria conforme PRD v0.6; registrar essa condição no relatório do dono. Não importar a proibição de autoaprovação do StockYard. Abrangência das aprovações obrigatórias e tratamento de falha de revalidação precisam de decisão funcional. Não marcar aprovação como concluída quando o movimento correspondente falhar.

Contagem: guardar saldo de referência, quantidade contada, autor e momento. Exemplo: referência 10, contagem 8, saída posterior 3, saldo atual 7. Não substituir 7 por 8 automaticamente. O método de conciliação, tratamento de movimentos posteriores e eventual nova contagem devem ser aprovados antes de implementar ajustes. Não assumir que o delta −2 é sempre válido sem verificar o contexto temporal.

## 9. Histórico, correções e diagnóstico

Movimentação confirmada não pode ser apagada ou editada para corrigir saldo (RN08). Registrar tipo, quantidade, motivo, produto, empresa, autor, ocorrência e registro; saldo anterior/posterior são campos técnicos propostos. Preservar autoria mesmo após desativação de usuário/produto.

Estorno compensatório é proposta inspirada no StockYard. Exemplo: saída errada de 3, correção +3 vinculada à original. Uma correção inversa que deixaria saldo negativo deve ser recusada. Definir autorização, correções parciais, duplicidade e vínculo antes de implementar. Não habilitar endpoint genérico de edição de saldo.

Reconciliação técnica proposta: comparar saldo armazenado com soma dos deltas confirmados desde saldo inicial zero, usando leitura consistente. Divergência gera diagnóstico, não alteração automática. Isso não substitui inventário físico. Implementação e periodicidade ainda não aprovadas.

## 10. Falhas, API e observabilidade

| Situação | Comportamento esperado |
|---|---|
| Quantidade inválida | Recusar sem efeito; indicar campo inválido. |
| Saldo insuficiente | Recusar integralmente; informar motivo. |
| Usuário sem permissão | Recusar no backend; não revelar dados de outra empresa. |
| Chave reutilizada com outro conteúdo | Recusar por conflito. |
| Falha de persistência | Rollback; erro controlado, sem sucesso falso. |
| Bloqueio expirado/deadlock | Tratar como falha transitória; retry limitado quando seguro. |
| Resposta incerta | Consultar resultado ou repetir com mesma chave. |

Definir códigos HTTP e formato padronizado de erros no contrato de API antes da integração. Registrar identificador de correlação, operação, resultado e duração; evitar senhas, tokens, payloads sensíveis e exposição de stack trace ao usuário. Auditoria de negócio deve preservar ator, empresa e vínculos pertinentes; logs técnicos não substituem histórico. Indicadores do dashboard usam dados confirmados e classificação única do saldo (zero, baixo, adequado), conforme RF06/RF07.

## 11. Plano de testes proposto

| ID | Cenário | Resultado esperado |
|---|---|---|
| ME-T01 | Cadastro novo e entrada 10 | Saldo inicial zero; depois 10 e um movimento. |
| ME-T02 | Saída 3 sobre 10 | Saldo 7, histórico consistente. |
| ME-T03 | Saída 8 sobre 7 | Recusa, saldo 7, sem novo movimento confirmado. |
| ME-T04 | Duas saídas concorrentes de 7 sobre 10 | Uma confirma; saldo 3. |
| ME-T05 | Mesma chave e payload em sequência e em paralelo | Um único efeito. |
| ME-T06 | Mesma chave, payload diferente | Conflito, sem novo efeito. |
| ME-T07 | Falha injetada entre gravações | Rollback de saldo, movimento e decisão. |
| ME-T08 | Quantidade zero, negativa, fração incompatível | Recusa sem alteração. |
| ME-T09 | Operação decimal válida | Resultado exato na precisão aprovada. |
| ME-T10 | Proposta pendente e rejeitada | Saldo inalterado. |
| ME-T11 | Aprovação válida concorrente | Um movimento, uma decisão efetiva. |
| ME-T12 | Gerente aprova própria ocorrência | Permitido conforme PRD, com rastreabilidade. |
| ME-T13 | Acesso cruzado entre empresas | Recusa sem exposição ou alteração. |
| ME-T14 | Resposta perdida após commit | Replay recupera resultado sem duplicar. |
| ME-T15 | Produto inativo ou inativação concorrente | Respeitar estado e regras aprovadas. |
| ME-T16 | Contagem com movimentos posteriores | Não sobrescrever saldo; validar método aprovado. |
| ME-T17 | Correção compensatória, se aprovada | Original preservado; não gerar negativo. |

Testes unitários para regras puras; testes de integração com PostgreSQL real de teste para transações, constraints e concorrência (conexões/transações independentes); testes de API para autorização, erros e replay. Não considerar banco em memória prova de comportamento de bloqueio PostgreSQL. Nenhum teste foi executado na elaboração deste documento.

## 12. Sequência de implementação sugerida

1. Alinhar PRD, regras, modelagem, contrato API e decisões pendentes; relacionar cards existentes no Trello.
2. Preparar PostgreSQL/Flyway, isolamento de empresa, catálogo persistente e saldo inicial.
3. Implementar autenticação e autorização necessárias às operações reais.
4. Construir entrada e saída centralizadas com transação, histórico, idempotência e concorrência desde o primeiro incremento funcional do motor.
5. Integrar frontend e testar cenários de falha e resposta incerta.
6. Acrescentar aprovações, perdas, devoluções e contagem conforme regras fechadas; correções e diagnóstico conforme aprovação.
7. Integrar indicadores reais, revisar segurança e validar MVP.

Não expor endpoints de escrita a usuários reais antes das garantias de segurança e integridade. A ordem detalhada deve respeitar dependências e planejamento acordado com João.

## 13. Referências e limites da pesquisa

- StockYard-MVP — revisão analisada `a46187cf50825dae908822270553321075920bbb`: `src/domain/services.ts`, função `postStock()` (aprox. linha 250), estorno (aprox. 470), reconciliação (aprox. 914). Inspiração: centralização, deltas, histórico e idempotência. Não reutilizar localStorage como persistência real, bypass de perfil ou idempotência sem validação de conteúdo.
- InvenTree — revisão analisada `819231c342e2631defbb687fbde0532a07f0b134`: `src/backend/InvenTree/stock/models.py`, `lock_quantity()` (3338–3367 conforme relatório), operações atômicas e bloqueios; testes de concorrência em `stock/tests.py` (aprox. 2444). Inspiração: transações reais e revalidação de saldo. Não importar retirada parcial silenciosa, arquitetura de plugins ou complexidade desnecessária.
- PRD v0.6 e `REGRAS_DE_NEGOCIO.md`: autoridade funcional e critérios de aceitação.

As referências vêm dos relatórios estáticos anteriores, não de nova inspeção dos repositórios nesta sessão. Confirmar caminhos, linhas, licenças e comportamento no Codex antes de implementar. Ambos os projetos tiveram licença MIT identificada; preservar licença e copyright quando adaptar código protegido. Não há garantia de segurança integral nem validação por execução.

## 14. Decisões pendentes

- Precisão e unidades definitivas; permissões em revisão no PRD.
- Modelo de isolamento, chaves, constraints e ordem de bloqueio.
- Contratos HTTP, escopo/retenção de idempotência, timeout e retries.
- Aprovações obrigatórias, conciliação de contagem, devolução avariada e correções.
- Estratégia de auditoria, diagnóstico de divergências e testes de integração.

Registrar decisões aprovadas nos documentos correspondentes antes da implementação. Este documento não altera o PRD nem autoriza mudanças de código por si só.

## Card #10 — saldo confirmado

A V9 preserva as tabelas da V4 e exige um único local ativo por empresa no máximo.
Antes da migração, corrija locais ativos duplicados e vínculos entre empresas distintas.
O catálogo inicia o saldo em zero. Para entradas e saídas confirmadas use
`StockEngine.move` com a sessão, empresa, produto, direção e quantidade positiva.
O serviço verifica a permissão, bloqueia o produto e depois o saldo e o local
com `FOR UPDATE`. Uma saída sem saldo retorna 409. A inserção em
`stock_movements` e a atualização de `stock_balances` participam da mesma
transação. Uma exceção de execução desfaz as duas operações.
O serviço é interno. Não há endpoint novo nem bloqueio de SQL direto para administradores.

### Teste em PostgreSQL 17

Em backend, use um banco vazio descartável chamado card10 e defina
SPRING_DATASOURCE_PASSWORD no ambiente. Ajuste usuário e porta conforme necessário.

```powershell
.\mvnw.cmd "-Dspring.datasource.url=jdbc:postgresql://127.0.0.1:55479/card10" "-Dspring.datasource.username=tester" "-Dspring.datasource.driver-class-name=org.postgresql.Driver" "-Dspring.flyway.placeholders.generatedStorage=STORED" "-Dtest=CatalogIntegrationTest" test
```

Duas saídas simultâneas disputam uma unidade. Apenas uma deve passar, com
saldo final zero e dois movimentos contando a entrada inicial. Outra prova
força falha após a entrada e verifica saldo zero e histórico vazio.

## Card #11 — contrato de movimentações confirmadas

Use sessão autenticada e CSRF no POST. A empresa vem da rota e precisa coincidir
com o vínculo ativo. A API deriva usuário, local, direção e saldos no servidor.

```http
POST /api/v1/organizations/42/stock-movements
Content-Type: application/json
Idempotency-Key: recebimento-1045

{"productId":17,"type":"ENTRY","quantity":10,"reason":"RECEIPT","occurredAt":"2026-12-21T14:00:00Z"}
```

| Tipo | Motivos aceitos | Efeito | Permissões |
| --- | --- | --- | --- |
| ENTRY | RECEIPT | soma | STOCK_ENTRY |
| EXIT | SALE, INTERNAL_USE | subtrai | STOCK_EXIT |
| RETURN_IN | CUSTOMER_RETURN_USABLE | soma | STOCK_ENTRY e APPROVE_CHANGE |
| RETURN_OUT | SUPPLIER_RETURN | subtrai | STOCK_EXIT e APPROVE_CHANGE |

A devolução direta é uma confirmação do usuário autorizado. Funcionários sem
aprovação recebem 403. O fluxo de propostas pendentes pertence ao módulo de
aprovações. Não há entrada de avariados. As combinações de tipo e motivo são
fechadas. Datas futuras, quantidade inválida e motivo incompatível retornam 400.

O POST retorna 200 com o movimento gravado. Gere uma chave única por empresa
(1 a 80 caracteres ASCII entre letras, números, ponto, dois-pontos, hífen e
sublinhado). Preserve a chave e os dados em cada tentativa. Uma repetição do
mesmo autor retorna o registro anterior, inclusive os saldos originais.
A comparação considera quantidade numérica e instante em microssegundos.
Reutilização divergente ou saldo insuficiente retorna 409. Produto ausente ou
inativo em nova operação retorna 404.

GET /api/v1/organizations/42/stock-movements?productId=17 exige STOCK_HISTORY.
O resultado em ordem de registro traz id, productId, locationId, userId, type,
quantity, reason, occurredAt, createdAt, balanceBefore e balanceAfter.
Exemplo com saldo inicial zero e quantidades 10, 4, 2 e 1, na ordem da tabela
acima, produz saldos 10, 6, 8 e 7. A data de ocorrência não reordena o saldo.
Não existem rotas de edição ou exclusão. Correções exigem movimento próprio.

## Card #12 — perdas, contagem física e decisão

A base é `/api/v1/organizations/{org}/approval-requests`. Use a sessão da
empresa e CSRF nos POSTs. Para propor, envie também Idempotency-Key como
no card #11, em um espaço de chaves separado por empresa e operação.

| Método e caminho relativo | Permissão | Resultado |
| --- | --- | --- |
| POST na base | PROPOSE_CHANGE e, para contagens, STOCK_COUNT | Proposta PENDING, sem movimentação |
| GET na base | APPROVE_CHANGE | Pendências para revisão |
| POST /{id}/decision | APPROVE_CHANGE | Decisão, responsável e movimento quando aplicável |
| GET /report | APPROVAL_REPORT | Decisões para o dono, inclusive autoaprovações |

Exemplo de perda de duas unidades

```json
{"productId":17,"type":"LOSS","quantity":2,"reason":"Quebra no transporte"}
```

Exemplo de contagem de oito unidades físicas

```json
{"productId":17,"type":"COUNT_ADJUSTMENT","quantity":8,"reason":"Inventário de fechamento"}
```

A quantidade de perda é positiva e a quantidade física pode ser zero.
O motivo da proposta é obrigatório, com até 255 caracteres. A V1 separa
registro e decisão mesmo para o dono e o gerente. Ambos podem confirmar
a própria proposta. O relatório sinaliza selfApproved para exibir
“Registrado e aprovado pela mesma pessoa”, com requestedBy, reviewedBy,
createdAt, reviewedAt e movementId. O movimento atribui a ocorrência ao autor.

Para aprovar, envie `{"decision":"APPROVED"}`. Para rejeitar, informe o motivo
em `{"decision":"REJECTED","note":"Produto encontrado na conferência"}`.
Rejeição mantém o saldo. Repetir a mesma decisão pelo mesmo responsável
com a mesma nota devolve o resultado anterior. Outra decisão retorna 409.

A aprovação bloqueia a proposta, o produto e o saldo. Revalida produto ativo,
unidade, local e saldo disponível. A perda subtrai do saldo atual. Para contagem,
o motor exige o mesmo saldo e a mesma última movimentação do registro inicial.
Mesmo que uma saída seja compensada por uma entrada, o ajuste antigo retorna 409.
Rejeite a solicitação antiga com motivo e registre outra contagem com nova chave.
Isso também libera a pendência que impede inativação do produto.

Sem movimento posterior, referência 10 e contagem 8 produzem uma baixa de 2.
Contagem igual à referência pode ser aprovada sem gerar movimento de valor zero.
Falhas desfazem movimento, item, saldo e decisão na mesma transação.

## Card #14 — reenvio seguro e auditoria

O cliente gera uma Idempotency-Key por tentativa lógica de movimento ou
proposta. Se a conexão cair, reenvia a mesma chave e os mesmos dados.
Mudar a chave indica uma nova intenção. O servidor revalida o acesso antes
de consultar o resultado. A chave é única por empresa e operação. Outro
ator ou conteúdo diferente recebe 409. Escopos distintos podem usar a mesma
chave. A decisão usa o ID da solicitação como chave natural.

| Escopo | Comparação com o registro original | Resposta repetida |
| --- | --- | --- |
| MOVEMENT | Autor, produto, direção, quantidade numérica, motivo e ocorrência em microssegundos | Movimento com saldos originais |
| PROPOSAL | Autor, produto, tipo, quantidade e motivo sem espaços externos | Proposta inicial PENDING, mesmo após decisão |
| DECISION | Revisor, decisão e nota normalizada | Decisão já confirmada |

O replay de proposta é um recibo de criação. Consulte fila e relatório para
o estado atual. O bloqueio por produto ou solicitação serializa concorrentes.
As restrições únicas também evitam a reutilização em produtos diferentes.
Falhas anteriores ao commit desfazem chave, auditoria, saldo e histórico.
Nunca gere uma chave nova para repetir uma resposta incerta.

A auditoria identifica empresa, usuário, vínculo, ação e entidade. Em uma
perda aprovada, o pedido identifica o autor, a decisão e a baixa auditada
identificam o revisor e o histórico do movimento mantém o autor original.
Para investigar erros use o X-Correlation-ID da resposta. O filtro registra
método, modelo da rota, status e duração, sem corpo, parâmetros ou chave.

### Proposta de correção para alinhamento

Preservar o lançamento original. Uma futura compensação teria ID próprio,
referência ao movimento da mesma empresa e produto, motivo, autor e chave
própria. Validar saldo e impedir dupla compensação. A autorização e a
possibilidade de correção parcial ainda dependem da equipe. A V14 não
expõe edição de saldo ou endpoint de estorno.
