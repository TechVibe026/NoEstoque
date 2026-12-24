# NoEstoque — Histórico de desenvolvimento

Registro acumulativo iniciado em 01/12/2026. Não é um histórico completo de todos os commits anteriores; consultar Git para isso. Acrescentar entradas sem apagar registros anteriores.

## 29/11–01/12/2026 — Pesquisa de referências (registro retrospectivo)
- Inventorydos avaliado e descartado para reaproveitamento; ausência de licença de reutilização identificada e limitações técnicas.
- StockYard-MVP e InvenTree selecionados como referências MIT. Análises locais estáticas de segurança e engenharia; não constituem certificação de segurança.
- StockYard: motor central, movimentações, idempotência, estornos e regras operacionais como referências. InvenTree: modelagem, transações, concorrência, rastreabilidade e arquitetura de backend.
- Direção: adaptar conhecimentos à stack do NoEstoque, sem migração de framework ou ampliação automática do MVP. Consultar os repositórios sob demanda.

## 01/12/2026 — Consolidação da documentação
### Entregas
- PRD v0.6 adotado como referência principal; fluxos e navegação anteriores preservados, com divergências a revisar.
- Organização em `docs/produto`, `docs/engenharia` e `docs/desenvolvimento`.
- Diretrizes de engenharia, guia de pesquisa open source, regras de negócio, motor de estoque, modelagem de dados e catálogo de referências preparados.
- Briefing e guia enviados ao João conforme relato do colaborador; aprovação técnica conjunta ainda não confirmada.
- Definido procedimento de contexto compartilhado: status substituível e histórico acumulativo.

### Commits confirmados
| Hash | Mensagem | Linhas adicionadas |
|---|---|---:|
| 181e4e7 | docs: adiciona PRD v0.6, fluxos e navegacao do NoEstoque | 986 |
| 344eef7 | docs: adiciona diretrizes de engenharia do NoEstoque | 139 |
| cf3ccd9 | docs: consolida documentacao de engenharia do NoEstoque | 851 |

Total: 1.976 linhas de documentação, além de duas imagens. Naquele momento, commits locais em develop; push ainda não confirmado.

### Validação e pendências
Estrutura conferida com `tree`, Git status e estatísticas de staging. Avisos LF/CRLF observados, sem impedir commits. Alterações locais do frontend preservadas fora dos commits. Nenhum build, teste ou alteração funcional realizado nesta sessão de documentação. Revisar propostas com João, atualizar Trello e conferir estado real do código.

### Continuação da sessão
Documentos de desenvolvimento preparados; registrar o respectivo hash e eventual push após confirmação no terminal.

## 01/12/2026 — Conclusão da documentação e integração com develop
- Commit `e30b073`: `docs: adiciona contexto IA, status e historico de desenvolvimento` (100 linhas).
- Total publicado dos quatro commits de documentação: 12 novos documentos, 2.076 linhas e duas imagens, antes desta atualização.
- `git fetch origin` revelou quatro commits locais e seis remotos divergentes.

### Commits remotos integrados (trabalho de backend atribuído ao João)
| Hash | Mensagem |
|---|---|
| 80a4201 | feat(backend): configura PostgreSQL e Flyway |
| c05cb1f | feat(database): cria migration inicial de organizacoes e usuarios |
| 4c40c72 | feat(database): cria roles e permissions |
| ff9920a | feat(database): cria settings products e units |
| 7489b47 | feat(database): cria locations balances e movements |
| 0817b27 | feat(database): cria approvals e audit logs |

### Integração e publicação
- Alterações locais do frontend guardadas com `git stash push -u -m "WIP frontend antes da integracao develop"`.
- `git merge origin/develop --no-edit` concluído sem conflitos, com commit de merge `e6979a2`.
- Alterações do frontend restauradas com `git stash apply`; cópia de segurança mantida no stash.
- `git push origin develop` confirmado: remoto atualizado de `0817b27` para `e6979a2`.
- Nenhuma alteração local pendente do frontend incluída no push.

### Validação e retomada
Integração Git confirmada pelo terminal. Não houve execução das migrations, build ou testes nesta sessão. Revisar as migrations frente ao PRD e à modelagem proposta, alinhar decisões com João, revisar Trello e diagnosticar frontend/PWA separadamente. Status e histórico atualizados para refletir os fatos confirmados; commit e push desta atualização ainda pendentes de confirmação.

## Modelo para próximas entradas
- Data e objetivo da sessão:
- Tarefa(s) do Trello:
- Entregas e arquivos alterados:
- Decisões e referências utilizadas:
- Validação (comandos, resultados e limitações):
- Commits e situação do push:
- Pendências e ponto de retomada:

---

## 01/12 a 02/12/2026 — Segurança, manutenção e retomada do PWA

### Objetivo da sessão

Retomar a tarefa #15 do Trello, referente à configuração do Angular como PWA, seguindo o novo procedimento de desenvolvimento orientado pela documentação.

Durante a análise das dependências, foram identificadas vulnerabilidades que justificaram interromper temporariamente o desenvolvimento do PWA.

### Diagnóstico inicial

A auditoria npm identificou sete vulnerabilidades:

- 1 de gravidade baixa.
- 1 de gravidade moderada.
- 5 de gravidade alta.

Foram analisadas dependências relacionadas ao Angular CLI, MCP, fast-uri, undici, Vite e Zod.

A auditoria de dependências de produção também identificou uma vulnerabilidade de gravidade alta relacionada ao Zod.

Comandos utilizados durante o diagnóstico:

- npm audit
- npm audit --omit=dev
- npm explain
- npm audit fix --dry-run --ignore-scripts

Simulações de atualização direta identificaram conflitos de dependências.

Nenhuma instalação foi forçada para contornar esses conflitos.

### Estratégia de manutenção

Foi decidido separar a manutenção de segurança do desenvolvimento funcional.

Procedimento adotado:

1. Conferir o estado da develop e do repositório remoto.
2. Preservar alterações locais utilizando git stash.
3. Criar uma branch específica para manutenção.
4. Atualizar dependências utilizando mecanismos oficiais.
5. Executar novas auditorias.
6. Validar build, testes e funcionalidades.
7. Revisar e versionar somente os arquivos da manutenção.
8. Integrar a correção à develop.
9. Recuperar seletivamente o trabalho anterior.

Branch criada:

fix/frontend-dependency-security

Backup criado:

WIP frontend antes da manutencao de seguranca

### Atualização do Angular

Comandos utilizados:

- npx --no-install ng update
- npx --no-install ng update @angular/core@22.2.5 @angular/cli@22.2.5

As versões efetivamente instaladas após a resolução das dependências foram:

- Angular Core: 22.3.2.
- Angular Compiler CLI: 22.3.2.
- Angular CLI: 22.3.0.
- Angular Build: 22.3.0.

Após a atualização, restou uma vulnerabilidade de gravidade alta relacionada ao undici.

A análise confirmou que essa dependência era utilizada indiretamente pelo ambiente de testes, por meio do jsdom.

### Correção da vulnerabilidade restante

Comandos utilizados:

- npm explain undici
- npm update undici --dry-run --ignore-scripts
- npm update undici --ignore-scripts

Undici atualizado de 8.11.2 para 8.14.0.

Resultado da auditoria após a manutenção:

- 300 pacotes auditados.
- Zero vulnerabilidades reportadas.

Não foram utilizados --force ou --legacy-peer-deps.

### Validação da manutenção

- npm run build: aprovado.
- npm test -- --watch=false: aprovado.
- 3 arquivos de testes.
- 4 testes aprovados.
- Aplicação executada localmente.
- Dashboard e catálogo conferidos visualmente.
- Cadastro e edição de produtos testados manualmente.

A revisão do Git confirmou que somente package.json e package-lock.json faziam parte da manutenção.

Foram observados avisos de conversão LF/CRLF, sem impedir o versionamento.

### Commit e integração

Commit confirmado:

cf5dee5 — fix(frontend): corrige vulnerabilidades nas dependencias

A branch de manutenção foi integrada à develop utilizando fast-forward.

Push confirmado para origin/develop.

A correção de segurança foi publicada sem incluir alterações funcionais pendentes do PWA.

### Recuperação do trabalho anterior

As alterações locais foram recuperadas seletivamente a partir do stash.

Os arquivos antigos de dependências não foram restaurados, evitando reintroduzir versões vulneráveis.

O Service Worker foi instalado na versão compatível com Angular Core:

- @angular/service-worker: 22.3.2.

A instalação foi precedida de simulação.

Também foi recuperada a alteração pendente do dashboard, que deverá ser tratada separadamente.

Resultado após a recuperação:

- 301 pacotes auditados.
- Zero vulnerabilidades reportadas.
- Build de produção aprovado.
- 4 testes aprovados em 3 arquivos.

As alterações do PWA permanecem locais, sem commit.

Os dois stashes foram preservados como medida de segurança.

### Aprendizados e decisões

- Segurança deve ser considerada desde o início do desenvolvimento.
- Vulnerabilidades devem ser analisadas antes de atualizações automáticas.
- Manutenção de dependências deve ser separada de mudanças funcionais quando necessário.
- Dependências transitivas também precisam ser acompanhadas.
- Simulações ajudam a identificar conflitos antes de modificar o ambiente.
- Build aprovado não substitui testes funcionais.
- Zero vulnerabilidades reportadas não representa garantia absoluta de segurança.
- Dependabot e GitHub Actions deverão ser avaliados para manutenção preventiva.

### Evolução da documentação compartilhada

CONTEXTO_IA.md atualizado para a versão 0.2.

Foram incorporados:

- Ordem de consulta para retomada do desenvolvimento.
- Procedimento de segurança e manutenção.
- Responsabilidades de cada documento.
- Preservação de assuntos aguardando alinhamento.
- Orientações para encerramento das sessões.

Foi definido que STATUS_ATUAL.md deve representar o estado consolidado de todo o projeto, e não somente a última sessão.

Informações anteriores que continuam relevantes devem ser preservadas.

HISTORICO_DESENVOLVIMENTO.md permanece acumulativo.

As decisões duradouras devem ser registradas nos documentos de produto e engenharia correspondentes.

O procedimento permanece sujeito ao alinhamento conjunto com João.

### Pendências e ponto de retomada

- Revisar e versionar a documentação desta sessão.
- Atualizar Trello conforme o progresso confirmado.
- Avaliar criação de tarefa específica de manutenção preventiva.
- Retomar tarefa #15: configuração e validação do PWA.
- Revisar Service Worker, manifest, ícones e identidade visual.
- Validar instalação e atualização do aplicativo.
- Tratar alteração pendente do dashboard separadamente.
- Alinhar documentação e decisões técnicas com João.

Nenhuma alteração no backend foi realizada nesta sessão.

Nenhum código de projetos open source foi incorporado.

A instalação e o comportamento de atualização do PWA ainda não foram validados.

## 02/12/2026 — Complementação do card #04 da API

- Escopo solicitado: estrutura de pacotes, validação Jakarta e tratamento global de erros.
- Antes das edições: develop limpa, HEAD f27d3c7, origin TechVibe026/NoEstoque;
  referências locais develop/origin/develop coincidentes, sem consulta remota por fetch.
- Lidos contexto IA, status, histórico, diretrizes e regras de engenharia, com consulta
  às seções pertinentes de modelagem, motor de estoque e PRD. Nenhum AGENTS.md encontrado.
- Confirmado pacote br.com.techvibe.noestoque. Service, config e exception já existiam;
  repository foi registrado por package-info.java, sem antecipar persistência de domínio.
- ApiError ganhou fields como mapa de listas de mensagens, preservando os cinco campos
  anteriores e o construtor de cinco argumentos.
- GlobalExceptionHandler passou a estender ResponseEntityExceptionHandler: validação de
  corpo e parâmetros, erros MVC com status/cabeçalhos preservados e falhas internas sanitizadas.
- Foram adicionados 13 testes MVC: corpo inválido com múltiplas mensagens, corpo válido,
  JSON malformado, corpo ausente, parâmetro com constraint, parâmetro ausente/tipo inválido,
  ResourceNotFoundException, rota inexistente, 405/Allow, 415, falha interna sem vazamento,
  retorno inválido como 500 e regressão do health com advice ativo.
- NoestoqueApplicationTests usa profile test e exclusões de datasource/JPA/Flyway somente
  no teste. Assim, a suíte não acessa o banco dev nem aplica migrations.
- HealthControllerTest passou antes das alterações. A suíte completa passou com 15 testes,
  zero falhas, zero erros e zero ignorados, usando Spring Boot 4.1.1, Spring 7.0.9,
  Hibernate Validator 9.1.3.Final, Maven 3.9.16 e JDK 22.0.2 (compilação release 21).
- A primeira execução completa foi interrompida após ficar sem progresso na inicialização
  dinâmica do Mockito. A repetição usou agente explícito, sem alterar pom.xml:
  `mvn -o "-DargLine=-javaagent:C:\Users\Joao\.m2\repository\org\mockito\mockito-core\5.23.0\mockito-core-5.23.0.jar" verify`.
- Nessa repetição, os 15 testes passaram, mas o empacotamento offline falhou por ausência
  do POM/dependências do maven-jar-plugin 3.5.1 no cache. Download dos artefatos já definidos
  pelo projeto autorizado para repetir verify sem -o. Nenhuma versão foi alterada.
- Resultado final de verify com agente explícito e acesso ao Maven Central: BUILD SUCCESS,
  15 testes aprovados e JAR executável gerado. O aviso de compartilhamento de classes da JVM
  com agente permaneceu informativo. Não foi necessária alteração permanente no Maven/Mockito.
- Diff revisado e busca de padrões de credenciais nos arquivos alterados/novos sem achados.
  Não houve mudança em pom.xml, health, service/config existentes, profiles, banco,
  Flyway, migrations V1–V5 ou frontend.
- Na entrega inicial, sem staging, commit, push ou alterações no Trello. Integração PostgreSQL e execução das
  migrations não foram testadas nesta sessão e continuam fora do escopo deste card.

Referência consultada para os pontos de extensão do Spring MVC:
https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/servlet/mvc/method/annotation/ResponseEntityExceptionHandler.html

### Validação complementar e versionamento do card #04

O JAR gerado foi iniciado localmente com profile test, porta aleatória em 127.0.0.1
e exclusões de datasource/JPA/Flyway apenas nos argumentos dessa execução.

Checklist confirmado por requisições HTTP reais:
- [x] GET /api/v1/health: 200, status UP e application NoEstoque API.
- [x] Rota inexistente: 404 no formato padronizado.
- [x] POST /api/v1/health: 405 com cabeçalho Allow contendo GET.
- [x] Preflight CORS: origem http://localhost:4200 aceita.
- [x] /test/errors: 404; endpoints exclusivos dos testes ausentes do JAR.
- [x] Processo da API encerrado após as verificações.
- [x] Build completo e 15 testes aprovados; evidências revisadas antes dos commits.
- [x] Diff revisado e busca de padrões de credenciais sem achados nas alterações.
- [x] Health, profiles, PostgreSQL/Flyway, migrations V1–V5 e frontend preservados.

O usuário solicitou commits separados por alteração e informou que fará o push.
Commits locais realizados em develop, um por arquivo, na ordem de dependência:

| Commit | Arquivo / entrega |
|---|---|
| ed277e5 | repository/package-info.java — responsabilidade do pacote |
| a6bf272 | ApiError.java — mensagens por campo |
| 08d275a | GlobalExceptionHandler.java — validação e erros HTTP |
| fc063fd | NoestoqueApplicationTests.java — isolamento do banco dev |
| b30b1ec | GlobalExceptionHandlerTest.java — 13 testes MVC |
| 314782a | STATUS_ATUAL.md — estado consolidado e evidências |

Esta atualização do HISTORICO_DESENVOLVIMENTO.md compõe o sétimo commit separado.
Nenhum commit vazio foi necessário. A escrita em .git exigiu liberação específica;
a primeira tentativa falhou por permissão antes de preparar qualquer arquivo.

Parte técnica do card #04 concluída localmente. Sem push ou alterações no Trello.
Publicação fica com o desenvolvedor. Integração PostgreSQL e execução de migrations
continuam não validadas nesta sessão e pertencem às tarefas de banco.


## 02/12/2026 — Implementação e validação do PWA

### Objetivo

Avançar na tarefa #15 do Trello, configurando o NoEstoque como aplicativo instalável e validando seu mecanismo de atualização.

### Implementação

- Configuração do Service Worker oficial do Angular 22.3.2.
- Habilitação do Service Worker no build de produção.
- Revisão do ngsw-config.json.
- Configuração do manifesto com nome, idioma, cores e modo standalone.
- Criação de identidade visual provisória com oito ícones PNG e um SVG.
- Configuração de ícone maskable.
- Atualização do index.html.

### Instalação e testes funcionais

- Instalação do NoEstoque pelo Chrome no Windows.
- Confirmação de abertura em janela independente.
- Validação da navegação entre dashboard e catálogo.
- Testes manuais de cadastro, edição, busca e filtros.
- Identificação de rolagem horizontal no dashboard, mantida como tarefa separada.

Os dados continuam demonstrativos e sem persistência real integrada ao backend.

### Investigação da falha de integridade

Durante os testes, o Service Worker apresentou estado EXISTING_CLIENTS_ONLY devido à divergência de hash do index.html.

A investigação comparou:

- Hash esperado pelo manifesto do Service Worker.
- Hash do arquivo compilado em disco.
- Hash do arquivo entregue pelo servidor de desenvolvimento.

Os arquivos compilados apresentaram integridade correta, enquanto os arquivos entregues pelo ng serve apresentaram divergência.

Foi adotado um servidor estático para reproduzir melhor o ambiente de produção.

### Ambiente temporário de testes

- Consulta das dependências e scripts do http-server 14.1.1.
- Criação de ambiente isolado na pasta temporária do Windows.
- Geração do package-lock.json sem instalação inicial.
- Auditoria de 49 pacotes, sem vulnerabilidades reportadas.
- Instalação utilizando npm ci --ignore-scripts.
- Nova auditoria sem vulnerabilidades reportadas.
- Identificação de aviso de dependência descontinuada.
- Execução restrita ao endereço local 127.0.0.1, porta 8080.

O http-server não foi incorporado às dependências do NoEstoque.

Após servir diretamente os arquivos compilados, os hashes esperados e recebidos coincidiram.

O Service Worker retornou ao estado NORMAL, sem erros registrados no diagnóstico final.

Nenhuma proteção de integridade foi desativada.

### Validação de atualização entre versões

Foi realizada uma alteração temporária no título do dashboard.

A segunda versão foi compilada separadamente em dist/pwa-test-v2, preservando a primeira versão.

O servidor estático passou a entregar a nova versão utilizando o mesmo endereço e porta.

O aplicativo instalado recebeu a atualização sem reinstalação ou limpeza manual do cache.

O diagnóstico do Service Worker confirmou:

- Estado NORMAL.
- Versão anterior: 64e5be084e928b7caa86421582793aa015e09144.
- Nova versão: bd1f318d53d8ff0f0abc829c1b27441b97995055.
- Clientes associados às duas versões.
- Verificação de atualização executada.
- Ausência de erros no diagnóstico apresentado.

Após a validação, o título original foi restaurado e o build definitivo foi gerado.

### Validações finais

- Build de produção aprovado em aproximadamente 4,9 segundos.
- Quatro testes automatizados aprovados em três arquivos.
- npm audit: zero vulnerabilidades reportadas.
- Revisão dos arquivos modificados e adicionados.
- git diff --cached --check sem erros.
- Alterações temporárias do título removidas.

### Versionamento

Commit:

d7a7f2e — feat(frontend): configura PWA do NoEstoque

- 16 arquivos.
- 162 linhas adicionadas.
- 10 linhas removidas.

Commit publicado em origin/develop.

A alteração local do dashboard.scss foi preservada fora do commit.

Nenhuma alteração no backend foi realizada.

### Aprendizados e melhoria de processo

- Testar o Service Worker utilizando arquivos estáticos do build de produção.
- Investigar divergências de integridade antes de modificar mecanismos de proteção.
- Isolar ferramentas temporárias das dependências oficiais do projeto.
- Validar atualizações por evidências técnicas, além da confirmação visual.
- Separar alterações de funcionalidades diferentes em commits independentes.

Foi identificado que o commit do PWA foi publicado antes da atualização da documentação.

Para as próximas sessões, atualizar e versionar a documentação antes do push, permitindo que código e contexto sejam disponibilizados juntos aos desenvolvedores.

### Pendências

- Validar instalação e funcionamento em dispositivos móveis.
- Validar hospedagem, HTTPS e rotas em produção.
- Definir identidade visual definitiva.
- Validar comportamento conectado após integração com o backend.
- Investigar a rolagem horizontal do dashboard.
- Encerrar o servidor temporário de testes e organizar o ambiente local.
- Atualizar o Trello.
- Manter os assuntos anteriores de alinhamento entre desenvolvedores.

Não considerar o PWA integralmente validado em todos os dispositivos.

Não implementar movimentações de estoque offline na V1.

### Integração de develop após rejeição do push do card #04

O push foi rejeitado por non-fast-forward: develop tinha sete commits locais do card #04
e dois commits remotos do PWA (d7a7f2e e f60fb6c). O usuário autorizou o assistente
a realizar a integração e o push. A árvore local estava limpa antes do merge.

Após git fetch origin, a integração foi feita por merge, preservando os sete hashes locais.
Conflitos somente em STATUS_ATUAL.md e HISTORICO_DESENVOLVIMENTO.md; registros do backend
e do PWA preservados. CONTEXTO_IA.md v0.3 e frontend recebidos do remoto sem edição adicional.
Código do backend permanece idêntico à versão com build, 15 testes e smoke test aprovados.
Não houve force-push, rebase, alteração de migrations ou atualização no Trello.
A publicação será verificada pela igualdade dos hashes local e remoto após o push.


## 06/12/2026 — Validação do card #06: PostgreSQL e migrations V1–V5

### Escopo e preparação

Branch develop, árvore inicialmente limpa, HEAD e referência local origin/develop
em 89728d9. Destino configurado: https://github.com/TechVibe026/NoEstoque.git.
Sem fetch, push ou operações no Trello. Frontend, PWA, stashes e trabalho do Daniel
preservados. Nenhum AGENTS.md encontrado nos caminhos aplicáveis.

Fontes do backend e pom.xml copiados para área temporária fora do repositório;
fontes comparados por SHA-256. A credencial fornecida foi carregada em memória,
passada pelo ambiente dos processos filhos e não inserida nos comandos, arquivos
de configuração, documentos, logs de execução da validação ou commits.

### Conexão e inicialização

- psql -X -w, host localhost, usuário postgres, banco noestoque_test,
  ON_ERROR_STOP=1. SELECT current_database()/current_user() confirmou o destino.
- PostgreSQL 17.11. Schema public inicialmente sem tabelas.
- pg_hba_file_rules mostrou scram-sha-256 para regras locais e loopback, sem erro.
- Maven 3.9.16 offline, Java 22.0.2 compilando release 21, Spring Boot 4.1.1.
  Execução equivalente a mvn -o spring-boot:run -Dspring-boot.run.profiles=dev.
- SPRING_DATASOURCE_URL apontou exclusivamente para
  jdbc:postgresql://localhost:5432/noestoque_test; servidor 127.0.0.1:18086.
- Flyway validou cinco migrations e aplicou V1–V5; aplicação iniciou e health
  /api/v1/health respondeu HTTP 200 com status UP.
- Nova inicialização validou os mesmos cinco checksums, reconheceu versão 5
  e informou que nenhuma migration era necessária; health novamente 200/UP.
- Encerramento explícito dos processos Java após os testes. A tentativa inicial
  de taskkill foi negada pelo ambiente; Stop-Process funcionou. Maven reportou
  falha por término forçado (exit -1), depois de ambas as inicializações terem
  sido comprovadas. Isso não foi interpretado como falha de migration.

### Histórico Flyway e estrutura

| Versão | Checksum | Resultado |
|---|---:|---|
| 1 | 682556165 | success=true |
| 2 | -1947088533 | success=true |
| 3 | 1736564512 | success=true |
| 4 | 136103541 | success=true |
| 5 | -187612346 | success=true |

Tabelas de domínio: organizations, users, organization_members, roles, permissions,
role_permissions, organization_settings, units, products, locations, stock_balances,
stock_movements, approvals e audit_logs; mais flyway_schema_history.
No domínio: 14 PK, 19 FK, nove UNIQUE, cinco CHECK; todas validadas no catálogo.
Seeds: dois roles, oito permissions, cinco units; role_permissions sem linhas.

### Testes e divergências

Onze rejeições esperadas confirmadas por SQLSTATE e nome exato da constraint:
PK duplicada; FK inexistente; SKU repetido na mesma empresa; membro repetido;
saldo repetido; mínimo negativo; saldo negativo; movimento zero; movimento
negativo; tipo de movimento inválido; estado de aprovação inválido.
SKU igual em empresas diferentes foi aceito como previsto.

Provas de lacunas realizadas por SQL em transação, sem simular proteção na API:
- Saldo com produto A/local B e movimento B/produto A/local A foram aceitos.
- Aprovação e auditoria da empresa B aceitaram usuário vinculado somente a A.
- APPROVED sem reviewed_at e perfil de membro INVALID foram aceitos.
- Unidade UN aceitou fração e NUMERIC(15,3) arredondou 1.23456 para 1.235.
- Uma empresa aceitou dois locais de estoque.

Todas as fixtures usaram IDs explícitos e foram desfeitas por ROLLBACK, incluindo
a função temporária de teste. Contagens posteriores: zero nas dez tabelas
operacionais; apenas schema/Flyway e seeds originais permaneceram.

Revisão estática adicional: ausência de RLS, de MANAGER no seed e de associações
role_permissions; perfil de membro sem FK/CHECK; referências entity_id sem FK;
ausência de vínculo aprovação–movimento; CASCADE/SET NULL com risco de perda de
histórico/autoria. Diferenças da modelagem conceitual (contagem, idempotência,
precisão e demais campos) registradas para alinhamento, sem implementação.

### Conclusão, limitações e versionamento

Execução V1–V5 e integridade básica aprovadas. Fechamento integral do card #06
como modelagem/isolamento permanece pendente do tratamento ou delimitação
explícita das divergências. Não considerar a aplicação pronta para múltiplas
empresas. Não houve testes de concorrência, backup/restauração, autorização por
API nem nova execução da suíte do card #04. Sem entidades/repositories de domínio,
ddl-auto=validate não comprova a compatibilidade de futuros mapeamentos JPA.

Nenhuma migration, código, configuração ou frontend alterado. Atualização apenas
de STATUS_ATUAL.md e deste HISTORICO_DESENVOLVIMENTO.md, em commits separados,
após conferir develop, status, diff, destino e ausência de segredos/arquivos sensíveis.
Commits locais; nenhum push ou force-push. Trello permanece sem alterações.


## 06/12/2026 — Fechamento técnico do card #06 conforme checklist informado

O usuário forneceu o checklist real após a validação das migrations. Ele exige
cinco grupos de tabelas e a validação em banco limpo. As atividades de criação
aparecem duas vezes: 11 entradas correspondem a seis critérios distintos.

### Aceite por critério

| Critério | Entrega/evidência | Resultado |
|---|---|---|
| Organizations, users e members | V1__create_organizations_users_members.sql | Atendido |
| Roles e permissions | V2__create_roles_permissions.sql | Atendido |
| Settings, products e units | V3__create_settings_products_units.sql | Atendido |
| Locations, balances e movements | V4__create_locations_balances_movements.sql | Atendido |
| Approvals e audit_logs | V5__create_approvals_audit_logs.sql | Atendido |
| Validar migrations em banco limpo | Banco noestoque_test inicialmente vazio; V1–V5 aplicadas com success=true, health 200/UP e nova inicialização sem reaplicação | Atendido |

As cinco entradas repetidas são atendidas pelos mesmos arquivos e evidências.
O percentual visual de 45% é do checklist fornecido; não representa uma medição
dos testes executados e não foi alterado, pois não houve operação no Trello.

### Correção da conclusão anterior

Card #06 concluído tecnicamente no escopo informado. A conclusão anterior havia
condicionado o encerramento a garantias de modelagem/isolamento que não constam
desse checklist. Este registro substitui essa condição de aceite, preservando
o histórico das verificações e todas as lacunas encontradas.

Isolamento entre empresas, autorização/perfis, política de quantidades/unidades,
unicidade de local, rastreabilidade de aprovações e retenção de histórico continuam
como pendências de evolução separadas. Não foram corrigidas nem declaradas seguras.
Devem ser tratadas antes das funcionalidades dependentes e da operação com várias
empresas. Não foi criada uma V6 ou ampliado o escopo para fechar este card.

### Verificação desta etapa e versionamento

- Início na develop, HEAD 4502049, árvore limpa, dois commits locais à frente da
  referência origin/develop. Sem fetch ou push.
- Arquivos V1–V5 presentes; nenhuma alteração em backend/frontend desde 89728d9.
- Consulta atual confirmou cinco migrations, todas com success=true, versão 5,
  e zero outras conexões no banco noestoque_test.
- Evidência de banco vazio, health e 11 testes negativos reaproveitada da validação
  real desta data, sem reaplicar migrations ou afirmar nova execução desses testes.
- Alterados somente STATUS_ATUAL.md e HISTORICO_DESENVOLVIMENTO.md, um commit por
  arquivo, após revisão de develop, status, diff, destino, arquivos sensíveis e segredos.
- V1–V5, configurações, frontend/PWA e trabalho do Daniel preservados.
- Sem push, force-push, consulta ou alteração no Trello. O fechamento aqui é técnico;
  a marcação administrativa do card/checklist permanece fora desta execução.


## 06/12/2026 — Daniel — Sincronização e validação mobile do card #15

### Sincronização do repositório

Daniel sincronizou a develop por fast-forward, integrando 12 commits remotos de f60fb6c até e81648f. O trabalho do João e a alteração local em dashboard.scss foram preservados. Os cards #04 e #06 estão tecnicamente concluídos conforme os registros existentes.

### Card #15 — Angular PWA

- Daniel validou o PWA em um Redmi Note 14 com Android. Usou o Android SDK Platform-Tools oficial, instalado fora do repositório.
- A conexão ADB foi feita por Wi-Fi, sem cabo USB. O ADB reverse redirecionou a porta 8080 para o servidor estático local, restrito ao loopback.
- O build de produção foi aprovado em 4,306 segundos. O PWA foi instalado pelo Chrome e abriu de forma independente pelo ícone.
- Navegação, cadastro, busca, edição e retorno ao dashboard foram testados manualmente com sucesso.
- O build temporário V2 foi aprovado em 3,450 segundos, em diretório separado. Daniel confirmou a atualização do aplicativo instalado sem reinstalação ou limpeza manual do cache.
- O HTML original foi restaurado automaticamente. O Git status confirmou apenas a alteração preexistente em dashboard.scss.
- Daniel desativou a depuração sem fio ao final. A primeira tentativa de encerrar o ADB falhou porque a variável PowerShell não estava disponível. A limpeza do ADB no computador ficou sem confirmação.

Card #15 tecnicamente concluído. A atualização no Trello está pendente.

Hospedagem definitiva, HTTPS de produção, identidade visual definitiva, integração com o backend e validações finais permanecem pendentes em seus respectivos escopos.

### Documentação e retomada

- STATUS_ATUAL.md passou a apontar para o CONTEXTO_IA.md v0.3 e consolida o estado do PWA, os próximos passos e o ponto de retomada.
- As informações do backend, as pendências de modelagem, segurança e isolamento e os dois stashes existentes foram preservados.
- Próximo passo proposto: revisar o card #20 e prosseguir conforme prioridades do Trello.

## 06/12/2026 — Fechamento do card #05: PostgreSQL/Flyway e ambiente local

### Escopo e estado inicial

O usuário forneceu a descrição do #05: conexão PostgreSQL, Flyway, migrations, ambiente local e arquivo de configuração de exemplo; aceite de execução em banco limpo. Autorizou completar o trabalho pelo Work. Develop em e81648f, árvore limpa, referência local origin/develop no mesmo commit. Os quatro commits do #06 haviam sido publicados pelo próprio usuário, conforme saída de push fornecida no chat.

Configuração original 80a4201 inspecionada: driver PostgreSQL e módulos Flyway no pom.xml; profile dev com URL local, usuário postgres, referência POSTGRES_PASSWORD, ddl-auto=validate e migrations em classpath:db/migration. Nenhuma senha fixa nessa configuração. Não existia exemplo versionado nem guia específico do backend.

### Alterações

1. `.gitignore`: correção de UTF-16 LE com BOM para UTF-8, preservando as mesmas regras e comentários. O Git não reconhecia as exclusões de .env e configuração local; git check-ignore confirmou o defeito antes e a proteção depois.
2. `backend/application-local.properties.example`: exemplo sem credenciais reais, senha referenciada por variável, conexão local, Hibernate validate, Flyway e bind em loopback. A cópia application-local.properties continua fora do Git.
3. `backend/README.md`: preparação do PostgreSQL e bancos, carga explícita do arquivo, senha por Read-Host -AsSecureString, psql, execução dev, health, histórico Flyway, limpeza da sessão e diagnóstico. Explica que .env não é carregado automaticamente e evita sobrescrever a cópia local existente ou apagar bancos para repetir testes.
4. `docs/desenvolvimento/STATUS_ATUAL.md`: aceite do #05 e evidências consolidadas.
5. `docs/desenvolvimento/HISTORICO_DESENVOLVIMENTO.md`: este registro.

### Validações e resultados

- Fontes e pom.xml da cópia temporária comparados por SHA-256 com o repositório.
- Exemplo copiado para application-local.properties; carregamento por SPRING_CONFIG_ADDITIONAL_LOCATION=file:./application-local.properties.
- POSTGRES_PASSWORD presente somente no ambiente dos processos de validação; SPRING_DATASOURCE_PASSWORD ausente, exercitando o placeholder do exemplo.
- Maven 3.9.16 offline, Java 22.0.2, Spring Boot 4.1.1, PostgreSQL 17.11; profile dev e URL jdbc:postgresql://localhost:5432/noestoque_test.
- Flyway: cinco migrations validadas, schema na versão 5, nenhuma reaplicação.
- Inicialização comprovada por Started NoestoqueApplication e health HTTP 200/UP em 127.0.0.1:18085. Aplicação encerrada ao final. Maven terminou com erro de processo encerrado intencionalmente; não foi usado como evidência de falha de inicialização nem de sucesso de build completo.
- Seis blocos PowerShell do README analisados pelo parser sem erro de sintaxe.
- git check-ignore verificou .env, .env.production, backend/.env, backend/application-local.properties e .yml; o .example não é ignorado.
- A transformação de .gitignore preserva exatamente o texto decodificado, normalizando somente codificação e quebras de linha.
- Aceite em banco vazio sustentado pela execução anterior do #06 nesta mesma data: zero tabelas antes, aplicação de V1–V5, cinco success=true e health 200/UP. O teste desta etapa validou a configuração de exemplo no banco existente; não recriou banco nem afirmou nova execução do zero.

### Conclusão e limites

Card #05 tecnicamente concluído, incluindo o exemplo e as instruções locais antes ausentes. Não houve alteração de migrations, código Java, pom.xml, profiles, frontend/PWA ou trabalho do Daniel; não foi criada V6. Pendências de integridade, autorização e operação em produção permanecem separadas deste aceite.

Cinco arquivos, cinco commits locais, sempre conferindo develop, status, diff do arquivo, destino, arquivos sensíveis e segredos antes de cada commit. Nenhum push, force-push ou operação no Trello nesta etapa. Credencial real ausente dos arquivos preparados, logs de execução e commits. Não foi executada novamente a suíte do #04.

## 06/12/2026 — Daniel — Validação da identidade visual

### Card #16 — Identidade visual e tokens

Validação realizada por Daniel em 06/12/2026:

- Revisão dos tokens globais, estilos do layout, Dashboard e Produtos.
- Consistência visual entre as telas existentes.
- Dashboard validado visualmente em desktop e mobile.
- Overflow horizontal investigado e correção validada.
- box-sizing: border-box confirmado no HEAD da develop.
- Menu mobile e navegação testados.
- Cadastro, edição, detalhes, busca e filtros testados no mobile.
- Navegação por teclado, foco visível e mensagens de validação testados.
- Build de produção aprovado em 3,344 segundos.
- Bundle inicial de 293,44 kB, com transferência estimada de 75 kB.
- Três arquivos de teste e quatro testes automatizados aprovados.
- git diff --check sem erros.

A identidade visual existente foi preservada.

Não foi realizada auditoria completa de contraste ou acessibilidade.

Pendência: formalizar com a equipe a decisão sobre o logo oficial.

Proposta: manter a identidade provisória e planejar o logo definitivo separadamente.

As validações de Produtos também contribuem para o card #20, cujo aceite completo permanece pendente.

Foi identificada uma divergência na classificação de estoque baixo entre Dashboard e Produtos. Conferir a regra de negócio antes de corrigir.


## 08/12/2026 - Daniel - Validacao DevEx

### Contexto

Iniciativa proposta por Daniel para reduzir comandos repetitivos,
padronizar rotinas e melhorar a experiencia de desenvolvimento.

Joao implementou os sete scripts PowerShell e sua documentacao.
Daniel sincronizou develop por fast-forward ate 2cca171,
preservando o trabalho local.

### Ambiente

- Windows PowerShell 5.1.
- Git 2.54.0.
- Node.js 24.21.0.
- npm 11.19.0.
- Eclipse Temurin JDK 21.0.13.1.

JDK 21 instalado durante a sessao, preservando Java 8.
JAVA_HOME e PATH configurados na sessao do PowerShell.

### Validacoes

- check.ps1: aprovado fora da raiz e com fetch autorizado.
- validate-frontend.ps1: build e 4 testes aprovados.
- validate-backend.ps1: Maven verify e 15 testes aprovados.
- validate-all.ps1: 19 testes aprovados, codigo 0.
- start-frontend.ps1: Angular iniciado na porta 4200.
- start-backend.ps1: Spring Boot iniciado na porta 8080.
- Endpoint /api/v1/health respondeu NoEstoque API, status UP.
- Ambos os servidores encerrados com Ctrl+C.
- Portas liberadas e processo Java encerrado.
- Variaveis temporarias de teste removidas.
- finish-session.ps1: aprovado, codigo 0.

### Seguranca e preservacao

- Diretorio original restaurado.
- Dois stashes preexistentes preservados.
- Alteracao local em dashboard.scss preservada.
- SHA-256 identico antes e depois da validacao.
- Nenhum arquivo funcional preparado para commit.
- Nenhuma migration executada durante esta validacao.

### Limitacoes

- Backend iniciado com profile test e infraestrutura de banco
  desabilitada temporariamente.
- Integracao PostgreSQL/Flyway nao validada no PC do Daniel.
- Mockito apresentou aviso de compatibilidade futura com Java,
  sem impedir a aprovacao dos testes.
- Os 19 testes existentes nao representam cobertura completa.
- Commits, pushes, documentacao e Trello continuam manuais.

### Organizacao

Card #16 encerrado no Trello em 06/12/2026.
Identidade provisoria mantida; marca definitiva planejada
para o final da V1 em card separado.

### Conclusao

Sete scripts DevEx aprovados no ambiente testado do Daniel.
README dos scripts complementado com evidencias locais.

Proximos passos: revisar e publicar a documentacao, comunicar
Joao, revisar o aceite do DevEx no Trello e retomar o card #20.

### Validacao complementar e correcao DevEx - 08/12/2026

- Frontend: HTTP 200 na porta 4200.
- Backend isolado: HTTP 200 no endpoint de health.
- check.ps1 -Fetch: aprovado fora da raiz, com restauracao do diretorio.
- Identificada incompatibilidade do finish-session.ps1 com avisos nativos do Git no Windows PowerShell 5.1.
- Correcao registrada no commit 9d5e0ef.
- Avisos LF/CRLF: encerramento com codigo 0.
- Regressao em repositorio temporario: erros reais de whitespace detectados com codigo 2, tanto em alteracoes preparadas quanto nao preparadas.
- Protecao do conteudo do diff preservada.
- Sete scripts aprovados no ambiente do Daniel.
- Validacao integrada: 19 testes aprovados.
- Alteracao local do dashboard preservada.
- Backend com PostgreSQL real nao validado nesta sessao.
- Correcao ainda deve ser conferida no ambiente do Joao.

### Card #20 - Validacao do catalogo - 08/12/2026

- Cadastro, edicao, consulta, busca, filtros e inativacao demonstrativos revisados.
- Classificacao de estoque do dashboard alinhada a RF06.
- Build aprovado em 5,941 segundos.
- 28 testes aprovados: 22 de Produtos, 4 de Dashboard e 2 do App.
- Validacao realizada com os scripts DevEx.
- Escopo demonstrativo aprovado.
- Persistencia e permissoes reais dependem da integracao #27.
- Regras pendentes de inativacao e unidade exigem alinhamento da equipe.
- Mocks do catalogo e dashboard ainda separados.



## 08/12/2026 — Preparação da navegação e autenticação

**Responsável:** Daniel

**Card:** #17 — Criar layout base, navegação e rotas protegidas.

### Entregas

- Expansão das rotas do frontend.
- Criação de páginas provisórias.
- Centralização das permissões por perfil.
- Preparação do serviço de autenticação e dos guards.
- Implementação da regra de validade da sessão.
- Preparação da filtragem do menu por perfil.
- Ampliação dos testes automatizados.

### Evolução dos testes durante a sessão

| Etapa | Testes aprovados |
|---|---:|
| Catálogo de produtos | 28 |
| Guards e permissões | 40 |
| Navegação | 48 |
| Validade da sessão e navegação protegida | 58 |
| Menu por perfil | 63 |

### Resultado

- Build aprovado.
- 63/63 testes aprovados.
- Navegação demonstrativa revisada visualmente.
- 13 arquivos alterados.
- 676 inserções e 1 exclusão.

### Decisão técnica

Preparar a infraestrutura de autenticação do frontend sem implementar um mecanismo fictício de login ou armazenamento de credenciais.

A ativação das rotas protegidas e do menu por perfil ocorrerá após a integração com o backend.

O card #17 permanece em andamento.

**Commit:** `0af949b` — feat(frontend): prepara navegacao, guards e permissoes por perfil.



## 08/12/2026 — Refatoração do estoque e Dashboard

Responsável: Daniel
Branch: develop
Card: #19 — Dashboard

### Entregas

- Criação do módulo compartilhado core/estoque.
- Centralização do modelo e da classificação de produtos.
- Centralização dos dados demonstrativos iniciais.
- Refatoração dos componentes Produtos e Dashboard.
- Padronização dos indicadores e status visuais.
- Inclusão das unidades de medida nos alertas.
- Preservação dos comportamentos existentes.

### Testes e qualidade

- Classificação de estoque: 8 testes.
- Dashboard: ampliado de 4 para 10 testes.
- Produtos: 22 testes preservados.
- Total do frontend: ampliado de 63 para 77 testes.
- Build aprovado em 2,905 segundos.
- Validação visual e responsividade realizadas.
- Nenhuma falha automatizada identificada.

### Decisões técnicas

- Reutilizar uma única regra de classificação no frontend.
- Utilizar uma fonte comum de dados demonstrativos.
- Manter cópias independentes para evitar efeitos colaterais.
- Não antecipar persistência ou integração com a API.
- Não apresentar movimentações ou rankings fictícios.

### Commit

a7dfdeb — refactor(frontend): centraliza regras e dados demonstrativos de estoque

9 arquivos alterados, 328 inserções e 194 exclusões.

A integração real permanece pendente.

## 08/12/2026 — Telas de login e recuperação de senha

Responsável: Daniel
Branch: develop
Card: #18 — Login e recuperação de senha

### Entregas

- Componente de autenticação com layout responsivo.
- Formulários reativos de login e recuperação.
- Validação de preenchimento e mensagens de erro.
- Controle de visibilidade da senha.
- Estado de carregamento reativo com Angular Signals.
- Estrutura de confirmação de recuperação.
- Separação do layout público e interno.
- Configuração das novas rotas.

### Aprendizados técnicos

- Utilização de Reactive Forms e Validators.
- Leitura de dados das rotas com ActivatedRoute.
- Monitoramento da navegação com NavigationEnd.
- Utilização de Signals para atualização reativa da interface.
- Testes de interação e renderização do HTML.

### Validação

- Autenticação: 10 novos testes.
- Navegação: 2 novos testes.
- Total do frontend: 89 testes aprovados em 10 arquivos.
- Build aprovado em 5,120 segundos.
- Validação manual: 8 de 8 verificações aprovadas.

### Decisões técnicas

- Preservar a identidade visual existente.
- Utilizar e-mail provisoriamente como identificador.
- Não simular autenticação ou recuperação bem-sucedida.
- Manter o Dashboard como rota inicial até a integração.
- Não armazenar credenciais.
- Aguardar os contratos e serviços reais do backend.

Implementação, testes e documentação fazem parte
da mesma entrega lógica.

## 08/12/2026 — Movimentações de estoque

Responsável: Daniel
Branch: develop
Card: #21

### Entregas

- Modelos de movimentação e revisão.
- Funções independentes de busca, validação e prévia.
- Componente Angular de entradas e saídas.
- Interface responsiva com revisão em duas etapas.
- Atualização da rota de movimentações.

### Pesquisa aplicada

Investigação local, estática e somente leitura:

- StockYard-MVP: a46187cf50825dae908822270553321075920bbb
- InvenTree: 819231c342e2631defbb687fbde0532a07f0b134

Conhecimentos aproveitados:

- Busca por nome e SKU.
- Seleção de produtos ativos.
- Exibição de saldo e unidade.
- Tratamento de saldo insuficiente.
- Separação entre interface e regras de domínio.
- Bloqueio de ações durante carregamento.
- Cenários de testes de validação.

Implementação independente em Angular e TypeScript,
sem incorporação direta de código externo.

### Validação

- 28 testes das funções de movimentação.
- 24 testes do componente.
- 141 testes aprovados no frontend.
- Build inicial aprovado.
- Verificação visual em desktop e mobile.

### Limitações

Dados demonstrativos, sem persistência de movimentações.
Saldo previsto não representa confirmação do servidor.
Idempotência real e integração permanecem pendentes.
Precisão decimal provisória para demonstração.

## 09–10/12/2026 — Conferência, ocorrências e aprovações

Responsável: Daniel
Branch: develop
Card: #22

### Entregas incrementais

1. Fundação das regras de conferência e aprovação.
2. Interface de conferência física, perdas e avarias.
3. Central de aprovações, histórico e revisão de decisões.

### Decisões de engenharia

- Centralizar modelos e validações em core/estoque.
- Reutilizar a validação de quantidades, permitindo zero
  explicitamente na conferência física.
- Separar dados demonstrativos dos componentes.
- Preservar autoria, justificativas e datas das decisões.
- Permitir autoaprovação conforme o PRD v0.6.
- Não alterar saldos nem simular decisões confirmadas.
- Organizar commits por entregas funcionais validadas.
- Priorizar testes relevantes em vez de quantidade.

### Validação

| Etapa | Novos testes | Total aprovado |
|---|---:|---:|
| Fundação | 88 | 229 |
| Conferência | 21 | 250 |
| Aprovações | 25 | 275 |

- Build final: 8,445 segundos.
- 16 arquivos de testes aprovados.
- Nenhuma falha automatizada.
- Conferência: 11/11 verificações manuais.
- Aprovações: 11/11 verificações manuais.
- Desktop e mobile simulado em 360px validados.

### Pesquisa aplicada

Referências REF08, REF09, REF14 e REF18 dos projetos
StockYard-MVP e InvenTree, investigados localmente pelo Codex.

Implementação independente, sem cópia direta de código.

### Versionamento

- f16bfe4 — feat(estoque): implementa regras de conferencia e aprovacao
- 08da405 — feat(frontend): implementa conferencia e ocorrencias
- Aprovações: mesma entrega Git que introduz este registro.

### Limitações

- Perfil de dono exclusivamente demonstrativo.
- Dados fictícios e independentes entre componentes.
- Nenhuma persistência ou movimentação real.
- Autorização, concorrência, atomicidade e idempotência
  dependem da integração com o backend.
- Reconciliação de contagens e regras de devolução pendentes.
- Relatórios completos de aprovação ainda não implementados.

A alteração preexistente em dashboard.scss foi preservada.

Card #22: escopo demonstrativo validado.
Aceite definitivo condicionado à integração.
## 10/12/2026 — Equipe e permissões

Responsável: Daniel
Branch: develop
Card: #23

### Implementação

- Fundação de equipe em core/equipe.
- Modelos, dados demonstrativos e funções de domínio.
- Página Angular de equipe e permissões.
- Pesquisa parcial por nome e e-mail.
- Indicadores de membros ativos e inativos.
- Convites com validação e revisão.
- Revisão de desativação e alteração de perfil.
- Integração da página à rota /equipe.
- Revalidação das permissões antes da confirmação.

### Regras implementadas

- Dono gerencia funcionários e gerentes.
- Gerente gerencia somente funcionários.
- Funcionário não acessa a administração da equipe.
- Nenhum perfil gerencia a própria conta.
- Membros inativos não podem sofrer novas alterações de perfil.
- Nenhuma operação efetiva é simulada.

### Validação

- Base anterior: 275 testes.
- Fundação de equipe: 19 novos testes.
- Componente: 26 novos testes.
- Total final: 320/320 testes aprovados.
- 18 arquivos de testes aprovados.
- Execução final: 18,94 segundos.
- Build de produção: 6,789 segundos.
- Validação manual: 5/5 verificações aprovadas.
- Desktop, mobile e três perfis validados por Daniel.

### Correções durante a validação

Uma expectativa incorreta no teste de pesquisa parcial
por e-mail foi corrigida, preservando a regra de busca.
A suíte completa foi executada novamente sem falhas.

### Limitações

A implementação é exclusivamente demonstrativa.
Autorização real, convites, persistência, isolamento
entre empresas e auditoria dependem do backend.

Nenhum código de backend ou dependência foi alterado.

A alteração preexistente em dashboard.scss foi preservada.

Card #23 validado no escopo demonstrativo.
Aceite definitivo condicionado à integração.

## 10/12/2026 — Padronização dos estados de interface

Responsável: Daniel
Branch: develop
Card: #25

### Implementação

- Componente reutilizável Feedback em shared/feedback.
- Centralização dos estados de carregamento, vazio, erro,
  sucesso, aviso, acesso negado e resultado incerto.
- Integração em Produtos, Autenticação, Movimentações,
  Conferência, Aprovações, Equipe e Dashboard.
- Padronização visual das mensagens.
- Suporte a leitores de tela, foco e ações contextuais.
- Preservação das regras de negócio e permissões existentes.

### Validação

- 21 novos testes do componente Feedback.
- Total: 341/341 testes aprovados em 19 arquivos.
- Build final aprovado em 4,352 segundos.
- Bundle inicial: 491,21 kB.
- Transferência estimada: 108,51 kB.
- Validação manual: 5/5 aprovada.
- Revisão Git aprovada após correção de whitespace.
- Validações realizadas utilizando os scripts DevEx.

### Versionamento

- 48a496a — feat(frontend): padroniza feedback e estados de interface
- a1ee4f8 — feat(frontend): conclui integracao dos estados de feedback

25 arquivos versionados nos dois commits de implementação.

### Decisões e aprendizados

- Centralizar feedbacks para facilitar manutenção.
- Não simular sucesso de operações dependentes do backend.
- Diferenciar falha confirmada de resultado incerto.
- Criar commits intermediários em pontos estáveis.
- Priorizar os scripts oficiais de desenvolvimento.
- Consultar a documentação antes de retomar novas sessões.

### Limitações

- Dados permanecem demonstrativos.
- Respostas reais da API dependem da integração.
- Estados assíncronos reais deverão ser validados durante
  a integração com o backend.
- Nenhuma dependência ou código de backend alterado.

### Alinhamento pendente — Card #24

Proposta de substituir a personalização visual por
Configurações da empresa, permitindo identificação própria
sem descaracterizar a identidade visual do NoEstoque.

Aguardando alinhamento com João. Nenhuma implementação iniciada.

A alteração preexistente em dashboard.scss foi preservada.
Os commits de implementação ainda estão locais.

## 10/12/2026 — Configurações da empresa

Responsável: Daniel
Branch: develop
Card: #24

### Decisão de produto

Daniel e João aprovaram a substituição da personalização
visual pelas configurações da empresa.

O NoEstoque mantém sua identidade visual, sem white-label
ou personalização de paletas.

### Implementação

- Modelagem e validação das configurações da empresa.
- Edição e pré-visualização do nome.
- Seleção e pré-visualização do logotipo.
- Suporte a PNG, JPEG e WebP.
- Limite de 2 MB e 4096 x 4096 pixels.
- Validação de decodificação de imagens.
- Cancelamento e restauração do logotipo padrão.
- Proteção contra resultados assíncronos obsoletos.
- Liberação de URLs temporárias.
- Permissão demonstrativa exclusiva do dono.
- Integração com o componente compartilhado Feedback.
- Interface responsiva e tokens do Design System.
- Integração com menu e rotas.
- Preservação da rota interna personalizacao.

### Desempenho

O bundle inicial atingiu 508,41 kB após a integração
da página, ultrapassando o orçamento de 500 kB.

Foi implementado Lazy Loading exclusivamente na rota
de configurações, sem aumentar o orçamento.

Resultado final:

- Bundle inicial: 491,88 kB.
- Transferência inicial estimada: 110,67 kB.
- Bundle sob demanda: 19,05 kB.
- Transferência sob demanda estimada: 4,98 kB.
- Build sem aviso de orçamento inicial.

### Validação

- Base anterior: 341 testes.
- 28 novos testes de domínio.
- 44 novos testes do componente.
- Total: 413/413 testes aprovados.
- 21 arquivos de testes aprovados.
- Build final: 8,556 segundos.
- Execução dos testes: 20,47 segundos.
- Validação manual: 5/5 aprovada por Daniel.
- Revisão Git aprovada.
- Scripts DevEx utilizados.

### Versionamento

- 1b97f77 — feat(frontend): implementa configuracoes da empresa

11 arquivos versionados no commit de implementação.

### Limitações e pendências

- Persistência real depende do backend.
- Autorização definitiva depende do servidor.
- Contrato de armazenamento do logotipo pendente.
- Limites de imagem sujeitos à confirmação do backend.
- Nenhum sucesso remoto é simulado.
- Nenhuma dependência adicionada.
- Nenhuma alteração no backend.

### Preservação do ambiente

- Alteração preexistente em dashboard.scss preservada.
- Dois stashes existentes preservados.

Card #24 concluído no escopo demonstrativo.
Aceite definitivo condicionado à integração.

Card #25 anteriormente publicado e atualizado no Trello.


## 13/12/2026 — Conclusão técnica do backend de autenticação

Card #07, branch develop, repositório local do João. Escopo explicitamente
autorizado: concluir sessão, usuário/vínculo, login, expiração/logout,
recuperação/redefinição, testes e documentação, sem push.

### Estado inicial e preservação

Árvore limpa, HEAD 32b66c9, sete commits à frente da referência local
origin/develop (0b767de). Os commits 1b97f77 e 0b767de do Daniel já estavam
integrados por rebase. Inspecionados branch/status/log/diff, remotes e stash list,
CONTEXTO_IA, status/histórico, PRD, diretrizes/modelagem e código real.
Cinco stashes preservados, incluindo `wip: formatacao GlobalExceptionHandler`.
GlobalExceptionHandler e migrations V1–V5 não foram alterados.

### Entrega

- Pacote `backend/.../auth`: entidades/repositories de usuário, vínculo e token;
  identidade da sessão, serviço de autenticação, controller, erros, filtro de
  revalidação e abstração/adaptador SMTP.
- V6: e-mail normalizado, versão da credencial, vínculo ativo, três perfis e
  tabela de hashes de tokens; reutilizadas as estruturas de V1/V2.
- SecurityConfig, SecurityErrorHandler e WebConfig: contexto persistente,
  rotação de sessão/CSRF, logout e CORS com credenciais em origens explícitas.
- Configuração de cookies, prazos, SMTP/TLS/timeouts e ausência de SQL em logs.
  Dependências de mail e H2 de teste gerenciadas pelo Spring Boot existente.
- Endpoints sob `/api/v1/auth`: csrf, login, me, logout, recuperar-senha e
  redefinir-senha. Payloads email/senha; retorno compatível com Sessao do frontend.
- Testes AuthIntegrationTest, SessionHttpTest e SmtpRecoveryMailSenderTest;
  testes anteriores de contexto/segurança agora usam banco isolado com Flyway.
- Atualizados STATUS_ATUAL, este histórico e MODELAGEM_DE_DADOS;
  criado `docs/engenharia/AUTENTICACAO.md` com contrato/configuração/limitações.

Nenhum cadastro, convite, endpoint administrativo ou permissão operacional foi
antecipado do card #08. Nenhuma tela foi alterada: integração é o card #26.
Não foram criados usuários de demonstração na aplicação, apenas fixtures de teste.

### Segurança e decisões

Sessão no servidor, cookie HttpOnly/Secure/SameSite=Lax; HTTP local apenas no
perfil dev. Timeout de inatividade 30m e limite absoluto 8h. Usuário e exatamente
um vínculo ativo para login; identidade/empresa/perfil/versão revalidados em cada
requisição. Falhas de credenciais/acesso têm resposta genérica.

Token com 256 bits de SecureRandom, somente hash SHA-256 no banco, validade 30m.
Recuperação substitui links anteriores. Redefinição bloqueia o usuário, verifica
uso único inclusive concorrente, atualiza hash pelo PasswordEncoder, remove
tokens e revoga sessões por versão da credencial. Nova senha entre 12 e 72
caracteres e no máximo 72 bytes UTF-8 para evitar truncamento do BCrypt.

Envio síncrono SMTP configurável, TLS obrigatório, timeouts de 5s; serviço
indisponível/falho retorna 503 sem simular envio. Falha de envio reverte o token
novo. Link usa fragmento para não enviar token em query/Referer. Nenhuma senha,
token ou credencial real foi exposta ou versionada. Não há atomicidade distribuída
entre SMTP e banco; a limitação está documentada no contrato.

### Validações efetivamente executadas

| Execução | Resultado |
| --- | --- |
| Testes focados AuthIntegrationTest, SmtpRecoveryMailSenderTest, SecurityConfigTest | 40 testes, 0 falhas/erros/ignorados, BUILD SUCCESS |
| AuthIntegrationTest e SessionHttpTest em PostgreSQL 17.11 descartável | 31 testes, 0 falhas/erros/ignorados, BUILD SUCCESS; V1–V6 aplicadas e segunda inicialização revalidada |
| scripts/validate-backend.ps1 | 56 testes, 0 falhas/erros/ignorados; BUILD SUCCESS; JAR gerado |
| scripts/validate-frontend.ps1 | Build aprovado; 413/413 testes em 21 arquivos; código 0 |
| git diff --check | Sem erros |

Cobertos login dos três perfis, acesso inválido, múltiplos vínculos, CSRF real,
troca do identificador de sessão, cookie HTTP real, expiração absoluta e por
inatividade, logout, alteração/desativação do vínculo, e-mail indisponível/falho,
hash de token, prazo, substituição, uso único concorrente e revogação de sessões.

Primeira tentativa Maven bloqueada por acesso de escrita ao cache de dependências;
permissão concedida e execução repetida com sucesso. Primeira tentativa PostgreSQL
falhou por encerramento do processo temporário entre comandos; reexecutada com
banco e testes no mesmo processo de comando, com sucesso. O banco temporário foi
encerrado ao final. Nenhum banco de desenvolvimento foi utilizado/modificado.

Java 22.0.2 local com target 21; JAVA_HOME e agente Mockito definidos apenas no
processo, conforme ajuste já documentado no DevEx. H2 2.4.240 em modo PostgreSQL
emitiu aviso de versão acima da verificada pelo Flyway; testes PostgreSQL reais
também passaram. Não houve auditoria nova de vulnerabilidades nem teste de entrega
em caixa postal real. Os totais de execuções diferentes não devem ser somados.

### Entrega Git e pendências externas

Versionamento local por arquivo alterado/criado, após revisão de branch/destino,
diff e busca de segredos; sem git add ., sem descarte e sem push. Os commits da
série devem ser considerados em conjunto. Referência remota conhecida localmente;
nenhuma nova integração remota executada.

Backend do card #07 tecnicamente concluído no escopo autorizado. Para operação
completa externa: configurar SMTP/credenciais/remetente e URL HTTPS da tela,
validar entrega real, provisionar contas pelo fluxo administrativo e integrar
frontend no card #26. Sem SMTP configurado, recuperação responde 503.

O conector não teve acesso ao quadro compartilhado APnLOWO2. A busca localizou
somente o quadro antigo https://trello.com/b/emYEEjB0/noestoque, cujo card #07
é https://trello.com/c/oQJTTDK3; essa cópia não foi alterada. No quadro compartilhado,
registrar conclusão técnica do backend, checklist 1–11 coberto no escopo local,
resultados acima e dependências externas; não declarar push nem entrega real de
e-mail. Configuração/validação externa deve permanecer explicitamente pendente.

## 15/12/2026 — #08 Empresas, membros e permissões

- Organização e vínculo do #07 com autorização por ação e empresa (V7). Referência REF12 do levantamento interno sobre InvenTree.
- Quatro novos testes de integração cobrem restrições do funcionário, aprovação, identidade forjada, isolamento, criação e desativação.
- Maven offline, H2, Mockito como javaagent e forkCount=0 no Windows. 60 testes passaram. PostgreSQL e SMTP externo não foram exercitados.

## 15/12/2026 — #09 Produtos, categorias e unidades

- Catálogo com JDBC e transações, SKU único por empresa, categoria opcional, mínimo por unidade, saldo inicial separado e inativação lógica. V8 aplicada sobre as migrações V1 a V7.
- Referências internas REF03, REF10 e REF16 sobre InvenTree. Sem cópia local do projeto externo para nova inspeção. Decisões provisórias e contrato HTTP registrados no STATUS_ATUAL.
- Maven offline com Mockito como javaagent e forkCount=0, H2 em modo PostgreSQL. 69 testes passaram, incluindo 9 casos de catálogo. PostgreSQL real não validado.

## 22/12/2026 — #11 Entradas e saídas

- Reaproveitado o bloqueio transacional do #10. V10 adiciona itens, devoluções,
  ocorrência e chave de repetição. V11 impede alteração do histórico no PostgreSQL.
- StockController confirma movimentos e consulta o histórico do produto. O motor
  controla permissões, motivos, quantidade e saldo na mesma transação.
- Maven offline com Java 22 e Mockito como agente. Suíte H2 com 74 testes aprovados.
  PostgreSQL 17.11 descartável com 11 migrações e 14 testes de catálogo aprovados,
  incluindo repetição concorrente, disputa da última unidade, rollback, acesso,
  reconciliação dos quatro tipos e proteção contra UPDATE e DELETE.

## 22/12/2026 — #12 Perdas, contagens e aprovações

- V12 complementa approvals e registra referências de estoque. Aprovação e
  movimentação usam uma única transação. Rejeições exigem justificativa.
- João confirmou a autoaprovação rastreável do gerente e o bloqueio de ajuste
  após qualquer movimento posterior à contagem. Exige-se nova contagem.
- Maven offline, Java 22. H2 com 79 testes aprovados. PostgreSQL 17.11 com
  as 12 migrações e 19 testes de integração aprovados. Cobertura inclui
  decisões simultâneas, rejeição, permissões, relatório, revalidação, contagem
  sem diferença e rollback da decisão junto ao movimento e ao saldo.

## 22/12/2026 — #13 Dashboard e métricas descritivas

- Implementado o painel do dono por empresa com alertas atuais, itens sem
  movimentação, últimas movimentações, entradas, saídas e vendas por unidade.
  O catálogo e o painel usam a mesma classificação de saldo.
- V13 adiciona DASHBOARD_READ e índice para o filtro por data de registro.
  A janela padrão de 30 dias e o limite de dez resultados para movimentos
  recentes e ranking por unidade são escolhas iniciais do backend.
- Maven offline com Java 22. H2 com 82 testes aprovados. PostgreSQL 17.11
  com 13 migrações e 22 testes de integração aprovados. Validados painel
  vazio, permissões, isolamento, período, limite, saldo igual ao mínimo,
  pendências, perdas, uso interno e classificação separada de KG e UN.

## 22/12/2026 — #14 Auditoria e idempotência

- Reutilizada audit_logs da V5. A V14 adiciona contexto do vínculo, correlação
  HTTP e registro persistente por empresa e operação. Referências REF06,
  REF07 e REF09. Correção compensatória documentada para alinhamento.
- Maven offline, Java 22. H2 com 84 testes aprovados. PostgreSQL 17.11
  atualizado da V13 para a V14 com 24 testes de integração aprovados.
  Verificados reenvio após resposta perdida simulada no MockMvc, concorrência,
  divergência de conteúdo e ator, atribuição de decisão e rollback das chaves.


## 23/12/2026 — #26 Integração da autenticação

- Base develop 3823072. Integrados login, /me, logout, recuperação e redefinição
  com cookie, CSRF por escrita e proxy local. Ativados guards e menu por perfil.
- Mantida a matriz de navegação. A V12 concede ao gerente PRODUCT_READ, STOCK_HISTORY,
  STOCK_COUNT, PROPOSE_CHANGE e APPROVE_CHANGE. Conferir lacunas no #30. Backend e migrations preservados.
- Testes escritos. Build, execução da suíte, validação manual e aceite de Daniel
  pendentes. Fluxo de e-mail depende de SMTP, remetente e URL HTTPS da tela.

## 23/12/2026 — #26 Correções após reprovação na auditoria independente

- Invalidação de respostas antigas, consulta compartilhada, bloqueio no prazo
  local e revalidação na retomada. Eventos entre abas sem dados de identidade.
- Ajustados guards, erros CSRF/403, proteção de navegação e respostas incertas.
  Revisadas as concessões do gerente. M07 registrado para João, sem alterar backend.
- Regressões e testes com serviço real escritos. Pendentes nova auditoria,
  build, testes e validações de Daniel em navegador, duas abas, PWA e SMTP.


## 23/12/2026 — #26 Ajustes após a segunda auditoria

- N01–N03. Área privada preservada e inerte durante bloqueios temporários,
  descarte por mudança de identidade, suspensão durante logout e troca entre abas
  nas telas públicas. Regressões de Conferência e autenticação escritas.
- N04 reservado às integrações operacionais, N05 registrado para manutenção.
  M07 permanece com João. Nova auditoria, build, testes e validação manual pendentes.

## 23/12/2026 — #26 Validação da integração

- PostgreSQL 17.12 local configurado. V1–V14 aplicadas e revalidadas após reinicialização.
- Correção da localização do Flyway no perfil dev: 2c1a127.
- Três contas fictícias locais com hashes BCrypt; nenhuma credencial versionada.
- Login, logout, perfis, guards, HTTP 200/401/403, sincronização entre abas e recuperação de conexão validados.
- Recuperação sem SMTP e redefinição sem token validadas.
- Navegação nas sete páginas após Lazy Loading aprovada.
- Build: 9,363 s. Testes: 457/457 em 22 arquivos, 28,37 s.
- Bundle inicial reduzido de 532,84 para 364,06 kB (-31,7%), sem aviso de orçamento.
- Quatro avisos NG0956 nos testes de descarte por mudança de identidade, sem falhas.
- Commit frontend: c49d0f9.
- Pendentes SMTP real, redefinição completa, expiração temporal, PWA instalado, nova auditoria independente e M07 com João. Revisão operacional permanece no #30.
- Publicação e atualização do Trello pendentes.

## 23/12/2026 — Aceite do card #26

- Expiração real validada com sessão de um minuto, HTTP 401 e redirecionamento ao login.
- Critérios originais do card aprovados por Daniel.
- SMTP, PWA e auditoria complementar permanecem registrados, sem ampliar o escopo original do card.
