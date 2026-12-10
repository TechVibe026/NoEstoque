# NoEstoque — Status atual

Atualização: 10/12/2026 | Branch develop

## 1. Visão geral do projeto

Sistema de gestão de estoque para pequenos negócios da TechVibe.

Stack:
- Angular e TypeScript.
- Java e Spring Boot.
- PostgreSQL e Flyway.

PRD v0.6 permanece como referência principal de produto.
Preservar o escopo da V1.

## 2. Documentação e engenharia

Documentação estruturada e versionada:

- docs/produto: PRD, fluxos e navegação.
- docs/engenharia: diretrizes, regras de negócio, modelagem de dados, motor de estoque e referências open source.
- docs/desenvolvimento: contexto IA, status atual e histórico.

StockYard-MVP e InvenTree foram selecionados como referências técnicas após análises estáticas locais.

StockYard-MVP: referência para regras operacionais, movimentações, estornos e idempotência.

InvenTree: referência para arquitetura, modelagem, transações, concorrência e rastreabilidade.

Nenhum código desses projetos foi integrado ao NoEstoque nesta sessão.

As propostas de engenharia ainda precisam de alinhamento entre os desenvolvedores.

CONTEXTO_IA.md atualizado para v0.3, incorporando procedimentos de retomada, manutenção de segurança e documentação consolidada.

## 3. Estado do frontend

Funcionalidades existentes:

- Layout base e navegação lateral.
- Identidade visual e tokens centralizados.
- Dashboard com dados demonstrativos.
- Catálogo de produtos.
- Cadastro e edição de produtos.
- Busca por nome e SKU.
- Filtros por situação do estoque.
- Inativação de produtos.
- Validações de formulário.
- Ajustes de responsividade e acessibilidade.

Os dados ainda são demonstrativos.
Integração com backend não confirmada.

Dashboard e catálogo apresentam informações demonstrativas que ainda precisam ser unificadas futuramente.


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

Card #16 concluído e encerrado no Trello em 06/12/2026.

Decisão: manter a identidade provisória e desenvolver a marca definitiva ao final da V1. Card: https://trello.com/c/UPDdROIv.

As validações de Produtos também contribuem para o card #20, cujo aceite completo permanece pendente.

Foi identificada uma divergência na classificação de estoque baixo entre Dashboard e Produtos. Conferir a regra de negócio antes de corrigir.

## 4. Estado do backend

Estrutura inicial Spring Boot e endpoint de saúde registrados anteriormente.

Commits de backend integrados:

- 80a4201: configuração PostgreSQL e Flyway.
- c05cb1f: V1 — organizações, usuários e membros.
- 4c40c72: V2 — perfis e permissões.
- ff9920a: V3 — configurações, produtos e unidades.
- 7489b47: V4 — locais, saldos e movimentações.
- 0817b27: V5 — aprovações e auditoria.

A existência dos commits e arquivos foi confirmada pelo Git.

Execução das migrations V1–V5 validada em 06/12/2026; detalhes abaixo.

Ainda é necessário validar e alinhar:
- Divergências de modelagem e garantias adicionais de integridade.
- Configurações de persistência e segurança.
- Compatibilidade com o PRD e a modelagem proposta.
- Isolamento de dados por empresa.
- Contratos de API.

Cards #05 e #06 concluídos tecnicamente em 06/12/2026 no escopo informado:
configuração PostgreSQL/Flyway, ambiente local, exemplo sem credenciais, cinco
migrations iniciais e validação em banco limpo. Trello não consultado nem alterado
nesta conclusão; o estado visual dos cards/checklists não foi atualizado.

Autenticação, catálogo persistente e motor de estoque não estão confirmados como concluídos.

### Card #04 — complementação local em 02/12/2026

Inspeção inicial: branch `develop`, árvore limpa, HEAD `f27d3c7` e
origin `https://github.com/TechVibe026/NoEstoque.git`. Nenhum AGENTS.md encontrado.
As referências locais de develop e origin/develop coincidiam; não houve fetch.

Pacote base confirmado: `br.com.techvibe.noestoque`. Já existiam HealthController,
HealthService, WebConfig, ApiError, ResourceNotFoundException e GlobalExceptionHandler.
O handler anterior tratava somente ResourceNotFoundException.

Entregas do card:
- Pacote repository documentado em package-info.java, sem entidade ou repository fictício.
- ApiError preserva timestamp/status/error/message/path e acrescenta `fields`, mapa
  de nomes de campos para listas de mensagens; erros sem campos retornam mapa vazio.
- Validação Jakarta de corpos e parâmetros HTTP; múltiplas mensagens por campo são preservadas.
- Erros de corpo ausente/JSON inválido, 404, 405, 415 e demais erros MVC padronizados,
  preservando status e cabeçalhos do Spring. Falhas inesperadas e validação do retorno
  respondem 500 sem detalhes internos. Valores rejeitados e query strings não são incluídos.
- Testes HTTP em contexto MVC real, incluindo regressão do health com advice ativo.
- Teste de inicialização usa profile test e exclui infraestrutura de banco somente nesse
  teste, para não conectar ao PostgreSQL dev nem executar migrations durante a suíte.

Health, WebConfig, HealthService, pom.xml, profiles dev/test, PostgreSQL/Flyway,
migrations V1–V5 e frontend permanecem sem alterações.
Validação final: Maven verify com BUILD SUCCESS, 15 testes aprovados e JAR executável gerado.
Foi usado agente Mockito explícito; detalhes e falhas de ambiente resolvidas estão no histórico.
Validação adicional do JAR em execução: health 200/UP, rota inexistente 404,
método inválido 405 com Allow, CORS para localhost:4200 e ausência das rotas de teste.
API encerrada ao final; profile test com banco desabilitado somente por argumentos.

Código e testes versionados localmente em commits separados, conforme solicitado:
- ed277e5 — documentação do pacote repository.
- a6bf272 — mensagens por campo em ApiError.
- 08d275a — validação e tratamento global de erros.
- fc063fd — isolamento do teste de inicialização.
- b30b1ec — testes de validação e erros HTTP.

Parte técnica do card #04 concluída. Após rejeição por divergência do remoto,
o usuário autorizou a integração dos commits do PWA e o push pelo assistente.
Trello permanece sem alterações; este documento e o histórico registram a entrega.
Execução das migrations foi validada em 06/12/2026 no escopo do card #06;
a integração funcional com persistência continua pendente.

### Card #05 — concluído tecnicamente em 06/12/2026

Conexão PostgreSQL/Flyway já implementada em 80a4201. A configuração dev mantém
`spring.datasource.password=${POSTGRES_PASSWORD}`, sem senha fixa. Não houve
alteração no pom.xml, profiles, código Java ou migrations V1–V5.

Complementação do ambiente local:
- `backend/application-local.properties.example`: referência versionada com
  PostgreSQL local, senha por variável, Hibernate validate, Flyway habilitado e
  servidor restrito a 127.0.0.1. A cópia real não contém a senha.
- `backend/README.md`: pré-requisitos, criação dos bancos, leitura protegida da
  credencial, conexão psql, carga explícita do exemplo, execução, health,
  histórico Flyway e remoção das variáveis de sessão.
- `.gitignore`: conteúdo e regras preservados, codificação corrigida de UTF-16
  para UTF-8. Antes, git check-ignore não reconhecia as regras de ambiente local;
  após a correção, .env, .env.production e application-local.properties/yml são
  ignorados, enquanto o arquivo .example continua versionável.

Validações:
- Exemplo copiado para application-local.properties em cópia temporária do backend,
  fontes/pom comparados por SHA-256; carregado explicitamente por
  SPRING_CONFIG_ADDITIONAL_LOCATION com profile dev e POSTGRES_PASSWORD na sessão.
  Nenhum SPRING_DATASOURCE_PASSWORD foi usado para substituir o placeholder.
- Maven offline; conexão a noestoque_test; Flyway validou cinco migrations,
  versão 5, sem reaplicação; health HTTP 200/UP em 127.0.0.1:18085.
- Processo de teste encerrado. A saída não zero do Maven corresponde ao encerramento
  intencional do processo Java, depois da inicialização e do health comprovados.
- Seis blocos PowerShell do guia passaram pela análise de sintaxe; regras de
  exclusão verificadas com git check-ignore e conteúdo do exemplo revisado.
- O aceite de migrations em banco limpo reutiliza a execução real do card #06
  nesta data: banco inicialmente vazio, V1–V5 aplicadas e success=true nas cinco
  entradas. Este teste adicional do exemplo não recriou ou limpou o banco.

Aceite do #05 atendido. A configuração é de desenvolvimento local; autorização,
isolamento entre empresas e configuração de produção continuam com validações
próprias. Frontend/PWA e trabalho do Daniel preservados. Cinco arquivos alterados,
um commit por arquivo; sem push nem mudança no Trello nesta etapa.

### Card #06 — concluído tecnicamente em 06/12/2026

Execução das migrations iniciais aprovada em PostgreSQL 17.11 no banco
`noestoque_test`, inicialmente sem tabelas no schema public. A conexão direta por
psql autenticou; as regras locais consultadas em pg_hba_file_rules usam scram-sha-256.

Backend compilado e executado com profile dev em cópia temporária dos fontes,
conferida por SHA-256 contra develop. Maven offline, dependências já disponíveis;
URL de banco e credencial definidas somente no ambiente dos processos de validação.
Servidor restrito a 127.0.0.1:18086. Nenhum arquivo de configuração foi alterado.

Evidências:
- Flyway validou e aplicou V1, V2, V3, V4 e V5 em banco vazio.
- flyway_schema_history contém cinco entradas, todas com success=true.
- Segunda inicialização: cinco migrations validadas, schema na versão 5,
  sem migration pendente ou reaplicação. Health HTTP 200/UP nas duas execuções.
- 14 tabelas de domínio e flyway_schema_history; no domínio, 14 PK, 19 FK,
  nove UNIQUE e cinco CHECK, todas as constraints marcadas como validadas.
- 11 testes negativos confirmaram rejeição por PK, FK, UNIQUE e pelos cinco CHECK.
  SKU igual em empresas diferentes foi aceito; duplicado na mesma empresa, rejeitado.
- Seeds: dois perfis, oito permissões, cinco unidades; role_permissions vazio.
- Testes de integridade e de lacunas executados em BEGIN/ROLLBACK, com IDs explícitos.
  As dez tabelas operacionais verificadas voltaram a zero registros.
- Processos de aplicação iniciados para a validação encerrados ao final.

Pendências de evolução fora do checklist do card #06, sem alteração das migrations:
- Isolamento: saldo aceita produto de uma empresa com local de outra; movimento
  aceita empresa diferente da empresa do produto/local. Aprovações e auditoria
  aceitam usuários sem vínculo com a empresa. As FKs atuais validam existência,
  mas não coerência entre empresas; não há RLS habilitada nas tabelas.
- Perfil do membro aceita valor inexistente em roles. Seed não inclui MANAGER
  e não atribui permissões aos perfis. Autorização efetiva ainda não implementada.
- NUMERIC(15,3) aceita fração para UN e arredonda 1.23456 para 1.235;
  política de escala/unidade precisa ser validada antes da persistência.
- Mais de um local por empresa é permitido, embora o PRD V1 preveja um só.
- Aprovação aceita APPROVED sem reviewed_at; entity_id é referência polimórfica
  sem FK e não há vínculo estrutural de aprovação com movimento confirmado.
- Revisão estática: exclusões em cascata e SET NULL podem apagar histórico ou
  autoria; alinhar política de exclusão/retenção. Contagens, idempotência e demais
  diferenças da proposta conceitual continuam como evolução, sem ampliar este card.

Checklist de aceite informado pelo usuário e conferido:

- [x] Organizations, users e members — V1__create_organizations_users_members.sql.
- [x] Roles e permissions — V2__create_roles_permissions.sql.
- [x] Settings, products e units — V3__create_settings_products_units.sql.
- [x] Locations, balances e movements — V4__create_locations_balances_movements.sql.
- [x] Approvals e audit_logs — V5__create_approvals_audit_logs.sql.
- [x] Validar migrations em banco limpo — execução real, inicialmente sem tabelas,
  com cinco entradas success=true e health 200/UP; segunda subida sem reaplicação.

O checklist colado contém 11 entradas, sendo cinco atividades de criação repetidas.
São seis critérios distintos, todos atendidos; as repetições apontam para as mesmas
entregas. O percentual visual de 45% não foi atualizado, pois o Trello não foi alterado.

Conclusão: card #06 tecnicamente concluído dentro do checklist efetivamente informado.
A conclusão anterior condicionava o aceite a modelagem/isolamento além desse escopo
e foi corrigida após o recebimento dos critérios. Não é necessária uma migration V6
para atender este card. As lacunas acima continuam reais, registradas separadamente
para evolução e devem ser tratadas antes das funcionalidades que dependem delas.
Este aceite não aprova uso por múltiplas empresas ou segurança integral da aplicação.
Não foram realizados testes de concorrência, backup/restauração, autorização por API
ou uma nova execução da suíte do card #04. Não há entidades/repositories JPA de domínio;
ddl-auto=validate não comprova ainda compatibilidade de mapeamentos de domínio.

## 5. Segurança e dependências

Manutenção de segurança do frontend realizada em 02/12/2026.

Resultado:
- Sete vulnerabilidades inicialmente reportadas corrigidas.
- Angular Core e Compiler CLI: 22.3.2.
- Angular CLI e Build: 22.3.0.
- Undici: atualizado de 8.11.2 para 8.14.0.
- Service Worker local: 22.3.2.
- Auditoria final: 301 pacotes e zero vulnerabilidades reportadas.
- Build de produção aprovado.
- Quatro testes aprovados em três arquivos.
- Dashboard e catálogo validados visualmente.
- Cadastro e edição testados manualmente.

Correção realizada em branch isolada, sem forçar instalações ou ignorar conflitos.

Commit publicado:
cf5dee5 — fix(frontend): corrige vulnerabilidades nas dependencias

Integração à develop por fast-forward.
Push confirmado para origin/develop.

Zero vulnerabilidades reportadas não representa garantia absoluta de segurança.

## 6. Estado do PWA — card #15 tecnicamente concluído

Tarefa #15 do Trello: Criar projeto Angular com PWA.

Implementação realizada em 02/12/2026.

Commit publicado:
d7a7f2e — feat(frontend): configura PWA do NoEstoque

Alterações implementadas:

- Service Worker oficial do Angular na versão 22.3.2.
- Configuração do Service Worker no build de produção.
- Manifesto com identidade NoEstoque e idioma pt-BR.
- Cores integradas à identidade visual existente.
- Oito ícones PNG e um ícone SVG provisório.
- Suporte a ícone maskable.
- Modo de exibição standalone.
- Registro do Service Worker fora do modo de desenvolvimento.
- Mensagem em português para navegadores com JavaScript desativado.

Validações realizadas:

- Instalação do aplicativo no Windows.
- Abertura em janela independente do navegador.
- Navegação entre dashboard e catálogo.
- Cadastro, edição, busca e filtros com dados demonstrativos.
- Integridade dos arquivos servidos.
- Inicialização do Service Worker em estado NORMAL.
- Detecção e gerenciamento de duas versões da aplicação.
- Atualização do aplicativo sem reinstalação ou limpeza manual do cache.
- Restauração do título original após teste temporário.
- Build definitivo aprovado.
- Quatro testes aprovados em três arquivos.
- Auditoria npm sem vulnerabilidades reportadas.

Durante os testes, foi identificada uma divergência entre os hashes esperados pelo Service Worker e os arquivos entregues pelo ng serve.

O problema foi resolvido utilizando um servidor estático para servir diretamente os arquivos compilados.

O http-server 14.1.1 foi instalado em ambiente temporário, fora do repositório, após auditoria de dependências. Não foi incorporado às dependências do NoEstoque.

Nenhuma proteção de integridade do Service Worker foi desativada.

### Validação mobile em 06/12/2026

- Daniel validou o PWA em um Redmi Note 14 com Android. Usou o Android SDK Platform-Tools oficial, instalado fora do repositório.
- A conexão ADB foi feita por Wi-Fi, sem cabo USB. O ADB reverse redirecionou a porta 8080 para o servidor estático local, restrito ao loopback.
- O build de produção foi aprovado em 4,306 segundos. O PWA foi instalado pelo Chrome e abriu de forma independente pelo ícone.
- Navegação, cadastro, busca, edição e retorno ao dashboard foram testados manualmente com sucesso.
- O build temporário V2 foi aprovado em 3,450 segundos, em diretório separado. Daniel confirmou a atualização do aplicativo instalado sem reinstalação ou limpeza manual do cache.
- O HTML original foi restaurado automaticamente. O Git status confirmou apenas a alteração preexistente em dashboard.scss.
- Daniel desativou a depuração sem fio ao final. A primeira tentativa de encerrar o ADB falhou porque a variável PowerShell não estava disponível. A limpeza do ADB no computador ficou sem confirmação.

Card #15 tecnicamente concluído e marcado como concluído no Trello.

Pendências nos respectivos escopos:

- Hospedagem definitiva e validação de HTTPS e rotas em produção.
- Identidade visual definitiva do aplicativo.
- Integração com o backend, validação do comportamento conectado e demais validações finais.
- Avaliar a experiência de atualização para o usuário em produção.


Não existe configuração de cache de dados da API no Service Worker atual.

Não implementar movimentações de estoque offline na V1.

A alteração local em frontend/src/app/pages/dashboard/dashboard.scss foi preservada e não entrou no commit do PWA.

A rolagem horizontal do dashboard foi investigada e a correção validada visualmente em 06/12/2026.




### Developer Tooling / DevEx - 08/12/2026

Sete scripts PowerShell implementados pelo Joao e validados
no computador do Daniel:

- check.ps1
- start-frontend.ps1
- start-backend.ps1
- validate-frontend.ps1
- validate-backend.ps1
- validate-all.ps1
- finish-session.ps1

Resultados:
- Frontend: build aprovado e 4 testes aprovados.
- Backend: Maven verify e 15 testes aprovados.
- Validacao integrada: 19 testes aprovados, codigo 0.
- Inicializacao e encerramento dos servidores confirmados.
- Health da API: UP.
- Diretorio original, alteracao local e dois stashes preservados.
- Fetch autorizado executado sem integrar alteracoes.

Backend validado em ambiente isolado, sem PostgreSQL e Flyway.
Evidencias detalhadas em scripts/README.md.

Validacao tecnica dos sete scripts concluida no ambiente testado.
Pendente: publicar documentacao, comunicar Joao e revisar
o encerramento do card DevEx no Trello.

Card: https://trello.com/c/L8nwSEQG

## 7. Backups locais

Dois stashes preservados:

- WIP frontend antes da manutencao de seguranca
- WIP frontend antes da integracao develop

Não descartar sem verificar a recuperação completa.

Conferir Git status antes de qualquer alteração.

## 8. Assuntos aguardando alinhamento entre desenvolvedores

- Documentação de engenharia e metodologia de desenvolvimento.
- Procedimento de contexto compartilhado para IAs v0.3.
- Utilização de StockYard-MVP e InvenTree como referências.
- Divergências entre fluxos antigos e PRD v0.6.
- Permissões do gerente e regras de aprovação.
- Modelagem de dados e compatibilidade das migrations.
- Precisão de quantidades e identificadores.
- Regras de reconciliação de contagem.
- Contratos de integração frontend/backend.
- Estratégia de manutenção contínua de dependências.
- Adoção futura de Dependabot e GitHub Actions.

Esses assuntos permanecem registrados até confirmação do alinhamento.

Não considerar propostas técnicas automaticamente aprovadas.

## 9. Próximos passos

Frontend:
1. Revisar o card #20 e prosseguir conforme prioridades do Trello.
2. Prosseguir com o card #17, respeitando as dependências de autenticação e permissões.
3. Planejar as validações finais do PWA nos escopos de hospedagem, identidade visual e integração.

Backend e integração:
1. Alinhar as pendências de modelagem e isolamento constatadas no card #06,
   preservando V1–V5 e planejando evolução versionada quando aprovada.
2. Alinhar decisões de modelagem e regras de negócio.
3. Definir contratos de API.
4. Validar autenticação, persistência e isolamento por empresa.
5. Avançar para catálogo persistente e motor de estoque após as fundações necessárias.

Organização:
1. Consolidar e versionar a documentação desta sessão.
2. Atualizar Trello conforme progresso confirmado.
3. Alinhar decisões pendentes entre desenvolvedores.
4. Planejar manutenção preventiva e automações de segurança.
5. Atualizar a documentação antes de publicar novos commits no repositório remoto.

## 10. Ponto de retomada

Backend: card #04 implementado, validado e versionado em sete commits separados.
Integração dos commits remotos d7a7f2e e f60fb6c realizada por merge, preservando
os hashes do backend e os registros do PWA. Conflitos restritos ao status e histórico
resolvidos mantendo as duas frentes. Publicação autorizada pelo usuário.
Os quatro commits de validação e fechamento do #06 foram publicados pelo usuário,
com push de 89728d9 para e81648f confirmado. A etapa do #05 começou em e81648f,
com develop limpa e alinhada à referência local origin/develop.

Card #06 concluído tecnicamente: os seis critérios distintos do checklist foram
atendidos. As pendências de modelagem e isolamento permanecem fora desse aceite e
devem orientar o planejamento das próximas entregas, sem mudança de prioridades
ou de cards no Trello na etapa de fechamento.

Card #05 concluído tecnicamente: exemplo de configuração local, guia do backend
e correção da codificação do .gitignore validados. As evidências foram registradas
no status e histórico. Os commits do #05 foram criados localmente, sem push naquela
etapa.

Manutenção de segurança e implementação do PWA concluídas e publicadas na branch develop.

Commits de referência:

- cf5dee5 — Correção de vulnerabilidades nas dependências.
- f27d3c7 — Consolidação da documentação de desenvolvimento.
- d7a7f2e — Configuração do PWA do NoEstoque.

Build de produção aprovado, quatro testes aprovados e auditoria npm sem vulnerabilidades reportadas.

Instalação no Windows e atualização pelo Service Worker validadas.

Daniel sincronizou a develop por fast-forward, integrando 12 commits remotos de f60fb6c até e81648f. O trabalho do João e a alteração local em dashboard.scss foram preservados. Os cards #04 e #06 estão tecnicamente concluídos conforme os registros existentes.

A instalação, a abertura independente e a atualização do PWA foram validadas no Redmi Note 14. O card #15 está tecnicamente concluído e encerrado no Trello.

Próximo passo proposto: revisar o card #20 e prosseguir conforme prioridades do Trello.

A revisão do dashboard.scss confirmou que o box-sizing: border-box já consta no HEAD. O diff local apresenta apenas a remoção de duas linhas em branco.

Consultar CONTEXTO_IA.md, histórico recente, Trello e código antes de iniciar alterações.

Atualizar a documentação antes do push, permitindo que os desenvolvedores recebam código e contexto atualizados juntos.

Este documento representa o estado consolidado do projeto.

Reescrever a cada atualização, preservando informações vigentes e pendências não resolvidas.

O histórico detalhado das sessões permanece em HISTORICO_DESENVOLVIMENTO.md.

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



## Atualização — 08/12/2026 — Card #17

### Frontend: navegação e preparação da autenticação

**Responsável:** Daniel

**Situação:** Em andamento — aguardando integração com o backend.

### Implementações realizadas

- Navegação entre as sete áreas previstas no layout.
- Páginas provisórias para funcionalidades ainda não implementadas.
- Modelagem dos perfis Dono, Gerente e Funcionário.
- Matriz centralizada de permissões por área.
- Estrutura inicial do serviço de autenticação.
- Guards de autenticação e autorização.
- Validação de expiração da sessão.
- Estrutura de filtragem do menu por perfil.
- Testes automatizados de navegação, permissões e validade da sessão.

### Validação

- Build aprovado em 3,484 segundos.
- 63 de 63 testes automatizados aprovados.
- 8 arquivos de testes.
- Revisão visual da navegação aprovada.
- Revisão Git sem erros de formatação.

### Pendências

- Definir o contrato de autenticação com o backend.
- Implementar login e gerenciamento real da sessão.
- Ativar os guards nas rotas da aplicação.
- Integrar o menu dinâmico à sessão autenticada.
- Implementar e validar a autorização no backend.
- Confirmar as permissões ainda pendentes no PRD.

As rotas demonstrativas permanecem acessíveis. Os testes de navegação protegida utilizam sessões simuladas exclusivamente no ambiente de testes.

**Commit de implementação:** `0af949b`.



## Atualização — 08/12/2026 — Dashboard e regras de estoque

### Implementação realizada

- Centralização da classificação de estoque em uma função compartilhada.
- Criação do modelo compartilhado de produto.
- Centralização dos dados demonstrativos iniciais.
- Padronização dos indicadores do Dashboard e do catálogo.
- Exclusão de produtos inativos dos alertas de estoque.
- Exibição das unidades de medida nos produtos críticos.
- Adequação da classificação à regra RF06.
- Ampliação dos testes automatizados.

### Validação

- Build aprovado em 2,905 segundos.
- 77 testes aprovados em 9 arquivos.
- Nenhuma falha nos testes.
- Validação visual desktop e mobile realizada.
- Consistência dos indicadores iniciais verificada.

### Pendências

- Integração com dados reais do backend.
- Sincronização dos dados entre páginas.
- Histórico real de movimentações.
- Ranking de produtos por saídas de venda.
- Alinhamento definitivo da proposta ENG-RN09.

Os dados demonstrativos possuem uma origem comum,
mas cada componente utiliza uma cópia independente.

### Commit

- a7dfdeb — refactor(frontend): centraliza regras e dados demonstrativos de estoque

A alteração preexistente em dashboard.scss foi preservada
fora do commit.


## Atualização — 08/12/2026 — Telas de autenticação

### Implementação realizada

- Criação das telas de login e recuperação de senha.
- Separação entre layout público e layout interno.
- Reutilização dos tokens da identidade visual.
- Implementação de formulários reativos do Angular.
- Validação de campos obrigatórios e formato de e-mail.
- Controle de visibilidade da senha.
- Estado de carregamento utilizando Angular Signals.
- Estrutura de confirmação de recuperação.
- Mensagens de erro e atributos de acessibilidade.
- Criação das rotas /login e /recuperar-senha.

### Validação

- Build aprovado em 5,120 segundos.
- 89 testes aprovados em 10 arquivos.
- 12 novos testes automatizados.
- 8 verificações manuais aprovadas.
- Responsividade desktop e mobile verificada.

### Pendências

- Definição do contrato de autenticação.
- Confirmação do e-mail como identificador de acesso.
- Integração com a API de autenticação.
- Recuperação real de senha.
- Ativação das rotas protegidas.
- Redirecionamento conforme o perfil autenticado.

As telas são demonstrativas. Não há autenticação simulada,
envio de e-mail ou armazenamento de credenciais.

A confirmação de recuperação está preparada, mas depende
de resposta real do backend.

Card #18: implementação demonstrativa validada,
aguardando integração para o aceite definitivo.

## Atualização — 08/12/2026 — Movimentações de estoque

Card #21 — Entradas e saídas (Front-end).

### Implementação

- Página de movimentações integrada à navegação.
- Busca de produtos ativos por nome e SKU.
- Seleção de entrada ou saída.
- Validação de quantidade, unidade, motivo e data.
- Validação de saldo insuficiente.
- Revisão da operação com previsão de saldo.
- Preservação dos dados ao retornar à edição.
- Estado de carregamento e bloqueio de ações.
- Interface responsiva utilizando a identidade visual existente.

### Validação

- 141 testes aprovados em 12 arquivos.
- 52 novos testes automatizados.
- Build inicial aprovado em 9,789 segundos.
- Interface conferida visualmente em desktop e mobile.
- Prévia de entrada e recusa de saldo insuficiente verificadas.
- Ajuste final de espaçamento externo.

### Open Source

Aplicação conceitual das referências REF01, REF02,
REF06, REF11 e REF18, com base nas análises locais
do StockYard-MVP e InvenTree realizadas pelo Codex.

Nenhum código externo foi copiado diretamente.

### Pendências

- Contrato definitivo da API.
- Identificador persistente dos produtos.
- Definição final das unidades e precisão decimal.
- Integração de movimentações e saldo (card #28).
- Idempotência e confirmação real pelo servidor.

Nenhuma movimentação real é registrada nesta etapa.

## Atualização — 10/12/2026 — Card #22

Responsável: Daniel
Branch: develop
Situação: implementação demonstrativa validada, aguardando integração.

### Entregas

- Modelos e regras compartilhadas de conferência e aprovação.
- Conferência física com cálculo de divergências.
- Registro demonstrativo de perdas e avarias.
- Validação de quantidades, unidades e justificativas.
- Central de aprovações com pesquisa, filtros e detalhes.
- Histórico de autoria e decisões.
- Identificação de autoaprovação.
- Revisão de aprovação e rejeição.
- Bloqueio de ações durante revisão e carregamento.
- Interfaces responsivas integradas à navegação.

### Validação

- Fundação: 88 novos testes.
- Conferência: 21 novos testes.
- Aprovações: 25 novos testes.
- Total: 275/275 testes aprovados em 16 arquivos.
- Build final aprovado em 8,445 segundos.
- Conferência: 11/11 verificações manuais aprovadas.
- Aprovações: 11/11 verificações manuais aprovadas.
- Desktop e mobile simulado em 360px validados.

### Commits publicados

- f16bfe4 — Regras de conferência e aprovação.
- 08da405 — Interface de conferência e ocorrências.

Implementação de Aprovações e documentação publicadas no commit 4d455f8. Card #22 aguardando integração no Trello.

### Pesquisa Open Source

Estudo conceitual de StockYard-MVP e InvenTree.
Referências REF08, REF09, REF14 e REF18.
Implementação independente, sem cópia direta de código.

### Pendências

- Contratos definitivos da API.
- Autenticação e autorização reais.
- Persistência das solicitações e decisões.
- Revalidação de saldo e reconciliação de contagens.
- Atomicidade, concorrência e idempotência.
- Relatórios de aprovação por período e responsável.
- Definição das regras de devolução.

Os dados e o perfil de dono são demonstrativos.
Nenhuma decisão gera movimentação real de estoque.

A alteração preexistente em dashboard.scss permanece preservada.

## Atualização — 10/12/2026 — Card #23

Responsável: Daniel
Branch: develop
Situação: implementação demonstrativa validada.

### Entregas

- Página de equipe e permissões integrada à navegação.
- Modelos e regras de equipe centralizados.
- Listagem, pesquisa e indicadores de membros.
- Formulário de convite com validação de e-mail.
- Revisão de convites, desativações e alterações de perfil.
- Permissões demonstrativas de dono, gerente e funcionário.
- Proteção contra alterações indevidas de permissões.
- Preservação conceitual de autoria e histórico.
- Bloqueio de confirmação efetiva sem backend.
- Interface responsiva.

### Validação

- 19 testes de regras de equipe.
- 26 testes do componente.
- 320/320 testes aprovados em 18 arquivos.
- Build aprovado em 6,789 segundos.
- Bundle inicial: 487,75 kB.
- Transferência estimada: 107,68 kB.
- Cinco verificações manuais aprovadas.
- Nenhuma falha ou problema visual relatado.

### Pendências

- Integração com autenticação e sessão reais.
- Contratos da API de equipe.
- Envio e gerenciamento real de convites.
- Persistência das alterações de acesso.
- Autorização obrigatória no servidor.
- Isolamento entre empresas.
- Registro persistente de auditoria e histórico.
- Atualização do card no Trello.

O seletor de perfil é exclusivamente demonstrativo.
Nenhum convite ou acesso real foi alterado.

A alteração preexistente em dashboard.scss permanece preservada.

### Próximo ponto de retomada

Concluir o versionamento do card #23 e consultar o Trello
antes de iniciar a próxima entrega do frontend.
