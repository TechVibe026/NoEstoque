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

Parte técnica do card #04 concluída. Após rejeição por divergência do remoto,
o usuário autorizou a integração dos commits do PWA e o push pelo assistente.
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

## 6. Estado do PWA — implementação publicada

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

Pendências:

- Validar instalação e funcionamento em dispositivos móveis.
- Validar comportamento conectado após integração com o backend.
- Definir identidade visual definitiva do aplicativo.
- Validar configuração de hospedagem, HTTPS e rotas em produção.
- Avaliar experiência de atualização para o usuário.
- Atualizar a situação da tarefa #15 no Trello.

Não existe configuração de cache de dados da API no Service Worker atual.

Não implementar movimentações de estoque offline na V1.

A alteração local em frontend/src/app/pages/dashboard/dashboard.scss foi preservada e não entrou no commit do PWA.

A rolagem horizontal identificada no dashboard deverá ser investigada separadamente.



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
1. Validar instalação e funcionamento do PWA em dispositivos móveis.
2. Investigar a rolagem horizontal e revisar as alterações pendentes do dashboard.
3. Prosseguir conforme prioridades e dependências do Trello.

Backend e integração:
1. Revisar migrations existentes sem modificá-las inicialmente.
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
Próximo passo após publicar: alinhar o encerramento do card #04 no Trello.

Manutenção de segurança e implementação do PWA concluídas e publicadas na branch develop.

Commits de referência:

- cf5dee5 — Correção de vulnerabilidades nas dependências.
- f27d3c7 — Consolidação da documentação de desenvolvimento.
- d7a7f2e — Configuração do PWA do NoEstoque.

Build de produção aprovado, quatro testes aprovados e auditoria npm sem vulnerabilidades reportadas.

Instalação no Windows e atualização pelo Service Worker validadas.

A instalação em dispositivos móveis permanece pendente.

Retomar a validação mobile e a revisão do dashboard conforme prioridades do Trello.

Existe uma alteração local não commitada no dashboard.scss, no ambiente de Daniel. Investigar a rolagem horizontal antes de modificar ou descartar essa alteração.

Consultar CONTEXTO_IA.md, histórico recente, Trello e código antes de iniciar alterações.

Atualizar a documentação antes do push, permitindo que os desenvolvedores recebam código e contexto atualizados juntos.

Este documento representa o estado consolidado do projeto.

Reescrever a cada atualização, preservando informações vigentes e pendências não resolvidas.

O histórico detalhado das sessões permanece em HISTORICO_DESENVOLVIMENTO.md.
