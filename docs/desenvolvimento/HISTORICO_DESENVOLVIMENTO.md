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
