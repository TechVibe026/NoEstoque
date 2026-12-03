# NoEstoque — Status atual

Atualização: 02/12/2026 | Branch develop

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

CONTEXTO_IA.md atualizado para v0.2, incorporando procedimentos de retomada, manutenção de segurança e documentação consolidada.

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

Ainda é necessário validar:
- Conteúdo e execução das migrations.
- Configurações de persistência e segurança.
- Compatibilidade com o PRD e a modelagem proposta.
- Isolamento de dados por empresa.
- Contratos de API.

As tarefas #5 e #6 do Trello permanecem em revisão.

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

Parte técnica do card #04 concluída localmente. Push fica a cargo do desenvolvedor.
Trello permanece sem alterações; este documento e o histórico registram a entrega.
Execução das migrations e integração com banco continuam pendentes fora do card #04.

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

## 6. Trabalho em andamento — PWA

Tarefa #15 do Trello: Criar projeto Angular com PWA.

Alterações anteriores recuperadas seletivamente após a manutenção de segurança.

Arquivos modificados localmente:

- frontend/angular.json
- frontend/package.json
- frontend/package-lock.json
- frontend/src/app/app.config.ts
- frontend/src/index.html
- frontend/src/app/pages/dashboard/dashboard.scss

Novos arquivos locais:

- frontend/ngsw-config.json
- frontend/public/icons/
- frontend/public/manifest.webmanifest

Service Worker instalado na versão compatível com Angular Core.

Build e testes aprovados após a recuperação.

As alterações do PWA e dashboard ainda não foram commitadas nem publicadas.

Pendências do PWA:

- Revisar configuração do Service Worker.
- Revisar manifest, nome e cores.
- Validar ícones e identidade visual.
- Revisar textos do index.html.
- Testar instalação como aplicativo.
- Testar comportamento de atualização.
- Confirmar requisitos de funcionamento conectado.
- Validar responsividade e experiência de instalação.

Não implementar movimentações de estoque offline na V1.

A alteração do dashboard deve ser tratada separadamente.

## 7. Backups locais

Dois stashes preservados:

- WIP frontend antes da manutencao de seguranca
- WIP frontend antes da integracao develop

Não descartar sem verificar a recuperação completa.

Conferir Git status antes de qualquer alteração.

## 8. Assuntos aguardando alinhamento entre desenvolvedores

- Documentação de engenharia e metodologia de desenvolvimento.
- Procedimento de contexto compartilhado para IAs v0.2.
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
1. Retomar desenvolvimento e validação do PWA.
2. Revisar alterações pendentes do dashboard.
3. Prosseguir conforme prioridades e dependências do Trello.

Backend e integração:
1. Revisar migrations existentes sem modificá-las inicialmente.
2. Alinhar decisões de modelagem e regras de negócio.
3. Definir contratos de API.
4. Validar autenticação, persistência e isolamento por empresa.
5. Avançar para catálogo persistente e motor de estoque após as fundações necessárias.

Organização:
1. Versionar documentação desta sessão.
2. Atualizar Trello conforme progresso confirmado.
3. Alinhar decisões pendentes entre desenvolvedores.
4. Planejar manutenção preventiva e automações de segurança.

## 10. Ponto de retomada

Backend: card #04 implementado, validado e versionado localmente em commits separados.
Próximo passo: o desenvolvedor publicar os commits e alinhar o encerramento no Trello.
O estado limpo inicial desta sessão difere do relato anterior de arquivos PWA pendentes;
o frontend e os stashes não foram alterados ou recuperados nesta sessão.

Manutenção de segurança concluída e publicada.

Ambiente local recuperado, com build e testes aprovados.

Retomar tarefa #15, revisando a configuração do Service Worker e os demais arquivos do PWA.

Consultar CONTEXTO_IA.md, histórico recente, Trello e código antes de iniciar alterações.

Este documento representa o estado consolidado do projeto.
Reescrever a cada atualização, preservando informações vigentes e pendências não resolvidas.

O histórico detalhado das sessões permanece em HISTORICO_DESENVOLVIMENTO.md.
