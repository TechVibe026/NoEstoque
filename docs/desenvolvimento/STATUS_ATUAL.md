# NoEstoque — Status atual

Atualização: 23/12/2026
Equipe: TechVibe
Branch de desenvolvimento: develop

## 1. Visão geral

NoEstoque é um sistema de gestão de estoque para pequenos negócios.

A V1 prioriza simplicidade, segurança, rastreabilidade e facilidade de operação.

Stack oficial:

- Frontend: Angular e TypeScript.
- Backend: Java e Spring Boot.
- Banco de dados: PostgreSQL.
- Migrations: Flyway.
- Distribuição: PWA.
- Contratos de API: OpenAPI como direção técnica.

O PRD v0.6 permanece como referência principal de produto.

Preservar o escopo da V1 e evitar complexidade desnecessária.

## 2. Estado consolidado do frontend

O frontend possui sete áreas implementadas no escopo demonstrativo:

- Dashboard.
- Produtos.
- Movimentações.
- Conferência e ocorrências.
- Aprovações.
- Equipe e permissões.
- Configurações.

A identidade visual, os tokens, a navegação e os componentes compartilhados estão estabelecidos.

As interfaces foram desenvolvidas incrementalmente, com testes automatizados e validações manuais.

Autenticação integrada e validada localmente no card #26. Integrações operacionais e validação externa da recuperação permanecem pendentes.

### 2.1. Identidade visual e responsividade — Card #16

Situação: concluído no escopo aprovado.

- Layout base e navegação lateral.
- Menu responsivo.
- Tokens centralizados.
- Identidade visual provisória.
- Navegação por teclado.
- Foco visível.
- Compatibilidade com desktop e mobile.
- Correção de overflow horizontal validada.

A identidade definitiva da marca será trabalhada ao final da V1.

Card relacionado à marca:

https://trello.com/c/UPDdROIv

Não foi realizada auditoria completa de acessibilidade ou contraste.

### 2.2. Navegação e autorização — Card #17

Implementado:

- Navegação entre as áreas da aplicação.
- Modelagem dos perfis Dono, Gerente e Funcionário.
- Matriz centralizada de permissões.
- Estrutura inicial do serviço de autenticação.
- Guards de autenticação e autorização.
- Validação de expiração de sessão.
- Estrutura de filtragem do menu por perfil.
- Testes automatizados.

Commit de referência:

- 0af949b.

No card #26 os guards consultam a sessão na API e o menu usa a matriz existente.
A V12 concede ao gerente PRODUCT_READ, STOCK_HISTORY, STOCK_COUNT, PROPOSE_CHANGE
e APPROVE_CHANGE. A V7 não concede STOCK_ENTRY, STOCK_EXIT, TEAM_MANAGE,
APPROVAL_REPORT ou SETTINGS_MANAGE ao gerente. A V13 reserva DASHBOARD_READ ao dono.
OrganizationAccess verifica empresa, vínculo, perfil, versão e ação no banco.
No #30, confrontar PRD e APIs, em especial entradas, saídas e gestão de equipe.
Equipe e Aprovações ainda usam perfil demonstrativo de dono internamente.
O servidor decide cada operação. Validar permissões operacionais no card #30.

### 2.3. Autenticação — Cards #18 e #26

Implementação versionada e validada localmente por Daniel. Ajustes N01–N03 submetidos aos testes automatizados; nova auditoria independente e validações externas permanecem pendentes.

- Login, recuperação e redefinição com formulários reativos e Feedback.
- Cookie do servidor, CSRF por escrita, restauração por /me, expiração e logout.
- Dono inicia em Visão geral. Gerente e funcionário iniciam em Produtos.
- Link temporário removido da URL antes do Angular. Sem persistência de credenciais.
- Respostas antigas descartadas, /me compartilhado, retomada do PWA e invalidação entre abas. Sem consultas periódicas.
- Regressões de concorrência, falhas e navegação executadas na suíte de 457 testes aprovados.
- N01–N03. Preservar o formulário oculto e inerte durante bloqueio temporário. Descartar ao encerrar sessão ou mudar usuário, empresa, vínculo ou perfil. Revalidar na retomada após saída inconclusiva e reconciliar troca entre abas nas telas de visitante.
- N04 — requisito das próximas integrações operacionais. Verificar a geração também nas respostas de sucesso antes de atualizar telas, serviços ou caches. Invalidar dados compartilhados ao trocar identidade ou empresa.
- N05 — observação de manutenção. Manter explícitas as transições entre bloqueio, revalidação e encerramento. Rever o acoplamento de serviço, guards e layout antes de acrescentar estados.
- M07 para João antes de exposição pública. Avaliar uniformidade de status e tempo na recuperação e limitação de tentativas. Ver AUTENTICACAO.md.
- Build e 457/457 testes aprovados em 22 arquivos.
- Login, logout, três perfis, guards, sincronização entre abas, restauração da sessão, HTTP 401/403 e indisponibilidade da API validados localmente.
- Recuperação sem SMTP e redefinição sem token validadas. Expiração temporal validada com prazo local de um minuto, HTTP 401 e redirecionamento ao login. Envio real, redefinição completa e PWA instalado permanecem como validações complementares.
- Lazy Loading nas sete áreas privadas. Bundle inicial de 364,06 kB, abaixo do orçamento de 500 kB.
- Commits publicados: 2c1a127 (Flyway), c49d0f9 (autenticação), 4edf1dc (validação) e b12c5b7 (aceite).
- Card #26 marcado como Concluído no Trello. Pendências complementares preservadas.
- Ambiente local de Daniel: PostgreSQL 17.12, Angular em http://localhost:4200 e backend em http://127.0.0.1:8080.
- Contas fictícias locais: dono@noestoque.invalid, gerente@noestoque.invalid e funcionario@noestoque.invalid. Senhas não documentadas.
- Contrato e encaminhamento local em [AUTENTICACAO.md](../engenharia/AUTENTICACAO.md).

### 2.4. Dashboard

Implementado:

- Indicadores de produtos cadastrados.
- Indicadores de estoque baixo e zerado.
- Listagem de produtos críticos.
- Classificação compartilhada de estoque.
- Exclusão de produtos inativos dos alertas.
- Exibição de unidades de medida.
- Estados informativos padronizados.

Commit de referência:

- a7dfdeb — Centralização das regras e dados demonstrativos.

A classificação está alinhada à RF06 do PRD.

Dashboard e catálogo utilizam a mesma origem de dados demonstrativos, porém com cópias independentes.

Pendências:

- Dados reais e sincronização entre páginas.
- Histórico real de movimentações.
- Ranking por saídas de venda.
- Confirmação da proposta ENG-RN09.
- Integração com os serviços do backend.

Nenhum histórico ou ranking fictício é apresentado.

### 2.5. Catálogo de produtos — Card #20

Implementado:

- Cadastro demonstrativo.
- Edição de produtos.
- Consulta de detalhes.
- Busca por nome e SKU.
- Filtros por situação.
- Inativação.
- Validação de campos obrigatórios.
- Validação de SKU duplicado.
- Validação de estoque mínimo.
- Classificação de estoque compartilhada.
- Feedback de operações demonstrativas.
- Responsividade.

Pendências:

- Persistência real.
- Contrato da API.
- Autorização no servidor.
- Regras definitivas de unidades e precisão.
- Confirmação das regras de inativação.
- Integração prevista no card #27.

O estoque inicial do cadastro permanece zerado.

Produtos com saldo positivo não podem ser inativados no fluxo demonstrativo atual.

### 2.6. Movimentações — Card #21

Implementado:

- Entradas e saídas.
- Busca de produtos ativos.
- Seleção por nome ou SKU.
- Validação de quantidade, motivo e data.
- Validação de saldo insuficiente.
- Prévia do saldo.
- Revisão da operação.
- Preservação dos dados ao voltar.
- Bloqueio de ações durante carregamento.
- Mensagens padronizadas.

Commit de referência:

- 62cf1d9 — Implementação e documentação do fluxo.

Pendências:

- Contrato definitivo da API.
- Identificadores persistentes.
- Precisão decimal definitiva.
- Integração de saldo e movimentações — Card #28.
- Idempotência.
- Atomicidade.
- Concorrência.
- Confirmação efetiva pelo servidor.

Nenhuma movimentação real é registrada.

A prévia não representa confirmação do saldo pelo servidor.

### 2.7. Conferência e aprovações — Card #22

Situação: implementação demonstrativa validada, aguardando integração.

Implementado:

- Modelos compartilhados de conferência e aprovação.
- Conferência física.
- Cálculo de divergências.
- Registro de perdas e avarias.
- Validação de quantidades e justificativas.
- Central de aprovações.
- Pesquisa e filtros.
- Detalhes das solicitações.
- Histórico de autoria e decisões.
- Identificação de autoaprovação.
- Revisão de aprovação e rejeição.
- Bloqueio de ações durante revisão.
- Feedback padronizado.

Commits publicados:

- f16bfe4 — Regras de conferência e aprovação.
- 08da405 — Conferência e ocorrências.
- 4d455f8 — Aprovações e documentação.

Validações anteriores:

- 275 testes automatizados aprovados.
- Conferência: 11/11 verificações manuais.
- Aprovações: 11/11 verificações manuais.
- Desktop e mobile em 360px validados.

Pendências:

- Contratos definitivos da API.
- Autorização real.
- Persistência de solicitações e decisões.
- Revalidação de saldo.
- Reconciliação de contagens.
- Atomicidade e concorrência.
- Idempotência.
- Relatórios por período e responsável.
- Regras de devolução.

Nenhuma aprovação ou rejeição gera movimentação real nesta etapa.

### 2.8. Equipe e permissões — Card #23

Situação: aguardando integração no Trello.

Implementado:

- Modelos de equipe.
- Regras de domínio.
- Listagem e pesquisa de membros.
- Indicadores de acessos ativos e inativos.
- Convites com validação.
- Revisão de convites.
- Revisão de desativações.
- Revisão de alterações de perfil.
- Revalidação de permissões.
- Estados vazios e acesso restrito padronizados.

Regras demonstrativas:

- Dono gerencia funcionários e gerentes.
- Gerente gerencia funcionários.
- Funcionário não administra equipe.
- Nenhum perfil gerencia a própria conta.
- Membros inativos não recebem novas alterações de perfil.

Commit publicado:

- 310bf55 — feat(frontend): implementa equipe e permissoes.

Validação da entrega:

- 19 testes de domínio.
- 26 testes do componente.
- 320 testes totais aprovados naquela etapa.
- Cinco verificações manuais aprovadas.

Pendências:

- Validar a integração de Equipe com a sessão do #26.
- Contratos da API de equipe.
- Envio e gerenciamento de convites.
- Persistência das alterações de acesso.
- Autorização obrigatória no servidor.
- Isolamento entre empresas.
- Auditoria persistente.

Nenhum convite ou acesso real é alterado.

### 2.9. Configurações da empresa — Card #24

Situação: implementação demonstrativa concluída e validada.

Escopo aprovado por Daniel e João em 10/12/2026.

A personalização visual foi substituída pelas configurações
de identificação da empresa, preservando a identidade do NoEstoque.

Funcionalidades implementadas:

- Edição do nome da empresa.
- Seleção e pré-visualização do logotipo.
- Validação de formato, tamanho e decodificação da imagem.
- Limite de 2 MB e 4096 x 4096 pixels.
- Formatos PNG, JPEG e WebP.
- Cancelamento e restauração do logotipo padrão.
- Permissão demonstrativa exclusiva do dono.
- Feedback acessível e responsividade.
- Carregamento sob demanda com Lazy Loading.
- Utilização dos tokens globais do Design System.

Validação:

- 28 testes de domínio.
- 44 testes do componente.
- 413/413 testes totais aprovados.
- 21 arquivos de testes aprovados.
- Validação manual: 5/5.
- Bundle inicial: 491,88 kB.
- Bundle da página: 19,05 kB.
- Build aprovado sem aviso de orçamento inicial.

Commit de implementação:

- 1b97f77 — feat(frontend): implementa configuracoes da empresa

Limitações:

- Persistência real depende do backend.
- Autorização definitiva deve ser validada pelo servidor.
- Armazenamento e recuperação do logotipo aguardam integração.
- Nenhuma confirmação de salvamento remoto é simulada.
- Sem white-label ou personalização de paletas.

Card:

https://trello.com/c/LLlFTijr

### 2.10. Estados de interface — Card #25

Situação: implementação e validação demonstrativa concluídas.

Componente compartilhado criado em:

frontend/src/app/shared/feedback/

Arquivos:

- feedback.ts
- feedback.html
- feedback.scss
- feedback.models.ts
- feedback.spec.ts

Estados disponíveis:

- Carregando.
- Vazio.
- Erro.
- Sucesso.
- Aviso.
- Acesso negado.
- Resultado incerto.

Recursos:

- Identidade visual compartilhada.
- Mensagens acessíveis.
- Ações contextuais.
- Bloqueio de ações quando necessário.
- Estados de foco.
- Indicador de carregamento.
- Respeito à preferência por movimento reduzido.

Integração realizada em:

- Produtos.
- Autenticação.
- Movimentações.
- Conferência.
- Aprovações.
- Equipe.
- Dashboard.

Decisões:

- Não simular sucesso dependente do servidor.
- Diferenciar falha confirmada de resultado incerto.
- Não confundir ausência de integração com ausência de dados.
- Preservar regras de negócio e permissões.
- Reutilizar componentes sem abstrações desnecessárias.

Commits locais confirmados:

- 48a496a — feat(frontend): padroniza feedback e estados de interface.
- a1ee4f8 — feat(frontend): conclui integracao dos estados de feedback.

Total de 25 arquivos versionados nos dois commits.

Validação final:

- 341/341 testes aprovados.
- 19/19 arquivos de testes aprovados.
- 21 novos testes do Feedback.
- Build de produção: 4,352 segundos.
- Bundle inicial: 491,21 kB.
- Transferência estimada: 108,51 kB.
- Validação manual: 5/5 aprovada.
- Revisão Git aprovada.

Pendências:

- Validar respostas reais da API.
- Integrar estados assíncronos reais.
- Validar erros de rede e resultados incertos em operações reais.
- Publicar os commits mediante autorização.
- Atualizar o Trello conforme o progresso confirmado.

Card:

https://trello.com/c/BX7XyjE8

## 3. Estado do backend

Stack estabelecida:

- Java.
- Spring Boot.
- PostgreSQL.
- Flyway.
- Maven Wrapper.

A estrutura inicial e o endpoint de saúde foram implementados.

Autenticação, autorização, persistência operacional e motor de estoque ainda não estão confirmados como concluídos.

O backend permanece como autoridade sobre saldo, permissões e integridade.

### 3.1. Fundação e tratamento de erros — Card #04

Implementado:

- Estrutura de controllers e services.
- Endpoint de saúde.
- Pacote repository documentado.
- ApiError padronizado.
- Erros de validação por campo.
- Tratamento global de exceções.
- Respostas HTTP apropriadas.
- Proteção contra exposição de detalhes internos.
- Testes de contexto e requisições HTTP.

Commits de referência:

- ed277e5
- a6bf272
- 08d275a
- fc063fd
- b30b1ec

Validação:

- Maven verify aprovado.
- 15 testes aprovados.
- JAR executável gerado.
- Health HTTP 200.
- Verificação de erros HTTP e CORS.

A suíte utilizou ambiente de teste isolado.

A integração funcional com persistência continua pendente.

### 3.2. PostgreSQL e Flyway — Cards #05 e #06

Commits de referência:

- 80a4201 — Configuração PostgreSQL e Flyway.
- c05cb1f — V1: organizações, usuários e membros.
- 4c40c72 — V2: perfis e permissões.
- ff9920a — V3: configurações, produtos e unidades.
- 7489b47 — V4: locais, saldos e movimentações.
- 0817b27 — V5: aprovações e auditoria.

Cards tecnicamente validados em 06/12/2026.

Entregas:

- Configuração local documentada.
- Exemplo sem credenciais.
- Senha fornecida por variável de ambiente.
- Correção da codificação do gitignore.
- Proteção dos arquivos locais de configuração.
- Cinco migrations iniciais.
- Validação em banco inicialmente vazio.

Evidências:

- PostgreSQL 17.11.
- Cinco migrations aplicadas com sucesso.
- Segunda inicialização sem reaplicação.
- Health HTTP 200/UP.
- 14 tabelas de domínio.
- 14 chaves primárias.
- 19 chaves estrangeiras.
- Nove constraints UNIQUE.
- Cinco constraints CHECK.
- 11 testes negativos de integridade.
- Seeds de dois perfis, oito permissões e cinco unidades.

A validação foi executada com banco de teste e operações controladas.

As pendências de modelagem não anulam o aceite técnico do checklist original.

Estado visual dos cards no Trello deve ser confirmado.

### 3.3. Autenticação e recuperação — Card #07

- Sessão no servidor com cookie HttpOnly/Secure/SameSite e CSRF ativo.
- Login por e-mail/senha com hash; GET `/api/v1/auth/me` com identidade derivada do banco.
- Revalidação de usuário/vínculo/perfil e revogação por versão da credencial.
- Expiração por inatividade/limite absoluto, rotação da sessão e logout.
- Token de recuperação aleatório de 256 bits; apenas SHA-256 persistido, prazo e uso único.
- Redefinição transacional com bloqueio do usuário e revogação de sessões/tokens.
- Serviço SMTP configurável, sem segredo versionado nem confirmação fictícia de envio.
- Migration V6 evolui as tabelas existentes; V1–V5 não foram alteradas.
- Contrato: [AUTENTICACAO.md](../engenharia/AUTENTICACAO.md).

Validação de 13/12/2026:
- Testes focados: 40 aprovados.
- PostgreSQL 17.11 descartável + servidor HTTP real: 31 testes aprovados, V1–V6 aplicadas e revalidadas.
- `scripts/validate-backend.ps1`: BUILD SUCCESS, 56 testes, zero falhas/erros/ignorados; JAR gerado.
- `scripts/validate-frontend.ps1`: build aprovado, 413 testes em 21 arquivos, zero falhas.
- `git diff --check`: sem erros. Cinco stashes preservados.

Card #07 tecnicamente concluído no backend dentro do escopo autorizado, com
dependência externa de SMTP/URL de redefinição e integração frontend explicitadas.
O quadro compartilhado do Trello não foi alterado por falta de acesso.
Conclusão técnica do backend não equivale a implantação com e-mail e frontend integrados.

### 3.4. Lacunas de modelagem e segurança

Pendências identificadas:

- Isolamento entre empresas.
- Coerência de empresa entre produtos, locais e movimentos.
- Gestão de usuários e vínculos no card #08; a autenticação já revalida o vínculo ativo.
- OWNER, MANAGER e EMPLOYEE reconhecidos na autenticação; V6 restringe os perfis e adiciona MANAGER.
- Associação entre perfis e permissões.
- Política de precisão decimal e unidades.
- Restrição de um local por empresa conforme V1.
- Integridade entre aprovações e movimentações.
- Obrigatoriedade de dados de revisão.
- Preservação de autoria e histórico.
- Política de exclusões e retenção.
- Estratégia de idempotência.
- Controle de concorrência.
- Reconciliação de contagens.

A modelagem atual permite determinadas inconsistências entre empresas que precisam ser tratadas antes do uso real.

Não alterar migrations aplicadas sem estratégia de evolução versionada.

Ainda não existe confirmação de testes completos de concorrência, isolamento, backup, restauração e autorização operacional.

## 4. PWA — Card #15

Situação: concluído no Trello.

Commit publicado:

- d7a7f2e — feat(frontend): configura PWA do NoEstoque.

Implementado:

- Service Worker oficial do Angular.
- Manifesto pt-BR.
- Ícones provisórios.
- Ícone maskable.
- Modo standalone.
- Identidade visual integrada.
- Mensagem para JavaScript desativado.
- Registro do Service Worker em produção.

Validações:

- Instalação no Windows.
- Abertura independente.
- Navegação e catálogo.
- Integridade dos arquivos.
- Atualização sem reinstalação.
- Service Worker em estado NORMAL.
- Instalação e atualização em Redmi Note 14.

Foi identificada e resolvida uma divergência entre arquivos servidos pelo ng serve e hashes do Service Worker.

A validação utilizou servidor estático temporário, sem adicionar dependências ao NoEstoque.

Nenhuma proteção de integridade foi desativada.

Pendências:

- Hospedagem definitiva.
- HTTPS em produção.
- Rotas em produção.
- Identidade visual definitiva.
- Integração real com backend.
- Experiência de atualização em produção.

Não existe cache de dados da API configurado no Service Worker.

Não implementar movimentações offline na V1.

A limpeza do ADB no computador após a validação mobile anterior ficou sem confirmação.

## 5. Segurança e dependências

Manutenção realizada em 02/12/2026.

Resultado registrado naquela etapa:

- Sete vulnerabilidades reportadas corrigidas.
- Angular Core e Compiler CLI: 22.3.2.
- Angular CLI e Build: 22.3.0.
- Undici: 8.14.0.
- Service Worker: 22.3.2.
- Auditoria de 301 pacotes.
- Zero vulnerabilidades reportadas naquela execução.

Commit publicado:

- cf5dee5 — fix(frontend): corrige vulnerabilidades nas dependencias.

A manutenção foi isolada e integrada por fast-forward.

Nenhuma dependência foi adicionada ou modificada durante o card #25.

A auditoria anterior não representa garantia atual de ausência de vulnerabilidades.

Diretrizes:

- Não versionar segredos.
- Preservar arquivos locais de configuração.
- Evitar force e legacy-peer-deps sem análise.
- Revisar dependências antes de atualizar.
- Executar auditorias periódicas.
- Validar funcionalidades afetadas.

Dependabot e GitHub Actions já estão configurados nos commits locais 32b66c9 e f958fbe. Execução remota e alinhamento da equipe permanecem pendentes; não houve push nesta sessão.

## 6. Developer Tooling / DevEx

Scripts oficiais implementados por João e validados no computador de Daniel em 08/12/2026.

Scripts:

- scripts/check.ps1
- scripts/start-frontend.ps1
- scripts/start-backend.ps1
- scripts/validate-frontend.ps1
- scripts/validate-backend.ps1
- scripts/validate-all.ps1
- scripts/finish-session.ps1

Documentação:

scripts/README.md

Uso obrigatório como procedimento preferencial de desenvolvimento.

Funções:

- check.ps1: verificar branch, status e commits.
- check.ps1 -Fetch: atualizar referências do remoto sem integração.
- start-frontend.ps1: iniciar Angular.
- start-backend.ps1: iniciar Spring Boot.
- validate-frontend.ps1: build e testes do frontend.
- validate-backend.ps1: Maven verify.
- validate-all.ps1: validação integrada.
- finish-session.ps1: revisão Git e whitespace.

Os scripts não executam automaticamente:

- Staging.
- Commit.
- Push.
- Pull.
- Merge.
- Reset.
- Stash.
- Alterações de documentação.
- Operações no Trello.

Validação original:

- Frontend: quatro testes aprovados naquela etapa.
- Backend: 15 testes aprovados.
- Validação integrada: 19 testes.
- Frontend HTTP 200.
- Backend health UP em ambiente isolado.
- Encerramento dos servidores confirmado.
- Preservação das alterações locais.

Correção de compatibilidade:

- 9d5e0ef.

O finish-session.ps1 foi corrigido para lidar com avisos do Git no Windows PowerShell 5.1 sem ignorar erros reais de whitespace.

A correção ainda deve ser conferida no ambiente de João.

O backend foi validado pelos scripts em ambiente isolado, sem PostgreSQL ou Flyway nessa execução.

A validação real de migrations realizada anteriormente permanece registrada separadamente.

Card DevEx:

https://trello.com/c/L8nwSEQG

A situação de encerramento no Trello deve ser confirmada.

## 7. Documentação e metodologia

Estrutura oficial:

docs/produto/

- PRD.md
- FLUXOS_APLICATIVO.md
- NAVEGACAO.md

docs/engenharia/

- DIRETRIZES_ENGENHARIA.md
- REGRAS_DE_NEGOCIO.md
- MOTOR_DE_ESTOQUE.md
- MODELAGEM_DE_DADOS.md
- REFERENCIAS_OPEN_SOURCE.md
- GUIA_PESQUISA_E_ADAPTACAO_OPEN_SOURCE.md

docs/desenvolvimento/

- CONTEXTO_IA.md
- STATUS_ATUAL.md
- HISTORICO_DESENVOLVIMENTO.md

O CONTEXTO_IA.md foi atualizado para a versão 0.4 nesta sessão, incorporando a utilização dos scripts oficiais e commits intermediários em pontos estáveis.

Procedimento:

1. Consultar documentação.
2. Conferir Git com os scripts oficiais.
3. Consultar Trello.
4. Inspecionar código.
5. Implementar incrementalmente.
6. Validar.
7. Revisar alterações.
8. Criar commits específicos.
9. Atualizar documentação.
10. Conferir remoto.
11. Publicar mediante autorização.
12. Atualizar Trello.

STATUS_ATUAL.md representa o estado consolidado, não um histórico cronológico.

HISTORICO_DESENVOLVIMENTO.md preserva as sessões anteriores.

Não depender exclusivamente da memória das IAs.

## 8. Referências open source

Projetos selecionados:

- StockYard-MVP.
- InvenTree.

StockYard-MVP:

- Movimentações.
- Validação operacional.
- Idempotência.
- Correções.
- Testes de domínio.

InvenTree:

- Arquitetura.
- Modelagem.
- Persistência.
- Transações.
- Concorrência.
- Permissões.
- Rastreabilidade.

Referências utilizadas conceitualmente nos cards #21 e #22.

Commits das cópias analisadas:

- StockYard-MVP: a46187cf50825dae908822270553321075920bbb.
- InvenTree: 819231c342e2631defbb687fbde0532a07f0b134.

Licença MIT identificada nas cópias analisadas.

As auditorias foram estáticas e não constituem garantia de segurança.

Nenhum código externo foi incorporado diretamente nas entregas registradas.

Preservar Angular, TypeScript, Java e Spring Boot.

Compreender, adaptar, respeitar licenças e validar.

## 9. Validação consolidada do frontend

Última validação em 23/12/2026: build aprovado em 9,363 s e 457/457 testes aprovados em 22 arquivos (28,37 s). Base anterior: 413 testes. Os tempos abaixo são registros da entrega de 10/12/2026.

Comando:

& .\scripts\validate-frontend.ps1

Resultados:

- Build aprovado.
- 413 testes aprovados.
- 21 arquivos de testes aprovados.
- Nenhuma falha automatizada.
- Build em 8,556 segundos.
- Bundle inicial de 491,88 kB.
- Transferência estimada de 110,67 kB.

Evolução registrada:

| Entrega | Total de testes |
|---|---:|
| Fundação inicial | 4 |
| Catálogo | 28 |
| Navegação e autorização | 63 |
| Dashboard compartilhado | 77 |
| Autenticação | 89 |
| Movimentações | 141 |
| Fundação de conferência | 229 |
| Conferência | 250 |
| Aprovações | 275 |
| Equipe | 320 |
| Feedback compartilhado | 341 |
| Configurações da empresa | 413 |

Validação manual mais recente:

- Card #24: 5/5 aprovada.
- Desktop e mobile.
- Estados vazios.
- Mensagens de erro.
- Acesso restrito.
- Revisão de operações.
- Ação de limpar filtros.

Os testes automatizados não substituem a validação de integração, segurança e uso real.

## 10. Git e preservação do trabalho

Repositório do João, branch `develop`. Na abertura desta sessão, árvore limpa e
sete commits locais sobre `origin/develop` (0b767de), incluindo os commits de
segurança, CI e Dependabot. Os commits 1b97f77 e 0b767de do Daniel já estavam
integrados por rebase. Não havia alteração local de dashboard nesta cópia.

Implementação do card #07 e documentação revisadas nesta sessão. Versionamento
por arquivo, sem `git add .` e sem push. A referência remota é a conhecida localmente;
não foi realizada integração adicional com o remoto.

Cinco stashes preservados sem aplicação ou descarte, incluindo
`wip: formatacao GlobalExceptionHandler`. Os backups citados em sessões do Daniel
continuam sendo registros daquele ambiente, não evidência de stashes nesta cópia.

## 11. Assuntos aguardando alinhamento com João

- Contrato de persistência e armazenamento do logotipo da empresa.
- Identidade visual definitiva.
- Confirmação conjunta do PRD v0.6.
- Divergências com fluxos e navegação anteriores.
- Diretrizes de engenharia.
- Metodologia de contexto compartilhado.
- Uso das referências open source.
- Permissões definitivas do gerente.
- Regras de aprovação e autoaprovação.
- Regras de devolução.
- Regras de inativação de produtos.
- Unidades e precisão decimal.
- Isolamento entre empresas.
- Modelagem e integridade das migrations.
- Reconciliação de contagens.
- Contratos de API.
- Estratégia transacional.
- Concorrência e idempotência.
- Política de auditoria e retenção.
- Manutenção de dependências.
- Dependabot e GitHub Actions.

Não considerar propostas automaticamente aprovadas.

Preservar estas pendências até alinhamento explícito.

## 12. Próximos passos

### Frontend inicial — cards #15–#25

Entregas demonstrativas concluídas pelo Daniel. Os commits 1b97f77 e 0b767de
já estão na base da develop local após rebase. Integração real e autorização
operacional continuam nos respectivos cards.

### Próxima sessão de frontend

- Consultar CONTEXTO_IA.md.
- Consultar STATUS_ATUAL.md.
- Consultar histórico recente.
- Consultar scripts/README.md.
- Conferir Git.
- Consultar prioridades e dependências no Trello.
- Selecionar a próxima entrega com Daniel.

Card #24 alinhado com João, implementado e validado no escopo demonstrativo.

### Backend e integração

- Concluir validações externas do #26 e manter a revisão operacional para o #30.
- Resolver lacunas de isolamento entre empresas.
- Alinhar modelagem e regras de negócio.
- Integrar catálogo persistente.
- Implementar motor de estoque.
- Integrar movimentações.
- Integrar conferência e aprovações.
- Integrar equipe e permissões.
- Integrar indicadores reais.
- Validar feedbacks com respostas reais do servidor.

A ordem definitiva deve respeitar as dependências e prioridades do Trello.

## 13. Ponto de retomada

Card #07: implementação de backend disponível localmente em develop: sessão,
login, vínculo, `/auth/me`, expiração, logout, recuperação e redefinição.
Contrato e configuração em [AUTENTICACAO.md](../engenharia/AUTENTICACAO.md).

Card #26 implementado em c49d0f9, com build, testes e validações locais aprovados nos cenários executados. Critérios originais de aceite do card #26 aprovados por Daniel. Pendências complementares registradas separadamente.
As áreas operacionais continuam demonstrativas atrás dos guards.

Pendências externas: configurar SMTP, remetente e URL HTTPS da tela de redefinição,
validar entrega em caixa postal e fluxo no frontend. Sem configuração de e-mail,
recuperação retorna 503. Contas reais não são criadas por seeds de demonstração.

O quadro compartilhado `https://trello.com/b/APnLOWO2/noestoque-copia` não ficou
acessível pelo conector. Foi localizado apenas o quadro antigo
`https://trello.com/b/emYEEjB0/noestoque`; ele não foi alterado. Atualizar o card #07
no quadro compartilhado com a entrega técnica local, resultados dos testes e
dependências externas, sem declarar publicação ou envio real de e-mail.

Preservar o trabalho local e os stashes. Não fazer push sem nova autorização.

## 15/12/2026 — #08 Empresas e acessos

A V7 associa ações a OWNER e EMPLOYEE. A sessão do #07 identifica o vínculo.
OrganizationAccess.require confere o vínculo ativo, a empresa, o usuário e a
permissão no banco. Cada consulta de negócio deve também filtrar pela empresa.

- GET /api/v1/organizations/{id} consulta a própria empresa. PATCH com name altera o nome (dono).
- GET e POST em /api/v1/organizations/{id}/members listam vínculos e criam funcionário com name e email (dono).
- DELETE em /api/v1/organizations/{id}/members/{memberId} desativa somente funcionário (dono).
- Escritas exigem CSRF. O primeiro acesso usa a recuperação de senha do #07 com SMTP configurado. Não há convite automático nem associação a contas existentes.
- A V12 também concede APPROVE_CHANGE ao gerente. O funcionário pode propor e não pode decidir.
- A V7 não adicionou permissões para MANAGER. As cinco concessões posteriores da V12 constam na seção 2.2. Cadastro e edição de produtos pelo funcionário seguem bloqueados enquanto em revisão.

## 15/12/2026 — #09 Catálogo de produtos

Branch feat/09-produtos-categorias-unidades baseada no #08 (db84a2b). Integrar o #08 primeiro.
A migração V8 inclui categorias por organização, chave composta para evitar vínculos
entre empresas e as unidades PC e M. Mantém as tabelas das migrações V3 e V4.

### API

Prefixo `/api/v1/organizations/{org}`. Usar a sessão do #07 e CSRF nas escritas.
OWNER e EMPLOYEE consultam. Somente OWNER escreve na matriz atual do #08.

| Método e caminho | Resultado |
| --- | --- |
| GET /units | Código, nome e indicador allowsFraction |
| GET /categories | Categorias da empresa |
| POST /categories | Cria categoria com name e devolve 201 |
| GET /products | Lista por nome. Filtros opcionais q (nome ou SKU) e active (true ou false). Sem filtro inclui inativos |
| POST /products | Cria produto ativo com saldo zero e devolve 201 |
| GET /products/{id} | Detalha o cadastro com saldo e datas |
| PUT /products/{id} | Substitui os campos de cadastro do produto ativo |
| DELETE /products/{id} | Inativa, mantém saldo, histórico e reserva do SKU. Devolve 204 |

Exemplo de corpo para POST e PUT de produto

```json
{"name":"Café","sku":"CAF-001","unit":"KG","minimumStock":0.250,"categoryId":null,"description":null}
```

Nome, SKU, código de unidade e mínimo são obrigatórios. O saldo inicial é criado
na mesma transação, sem movimento. Saldo, empresa e situação não são campos graváveis.
A unidade fica bloqueada após movimentação, mesmo quando o saldo volta a zero.

- 400 para dados inválidos, unidade desconhecida, fração incompatível ou categoria fora da empresa.
- 403 para empresa da rota diferente da sessão ou ação sem permissão. 404 para produto ausente na empresa.
- 409 para SKU ou categoria duplicada, alteração bloqueada ou conflito no local de estoque.

### Decisões provisórias para alinhamento

- SKU sem espaços nas pontas, preservando caixa e espaços internos. A restrição única da V3 vale por empresa.
- Categoria opcional. Mínimo não negativo com até 12 dígitos inteiros e três decimais, conforme NUMERIC(15,3). UN e PC exigem valor inteiro.
- Reutilizar o único local ativo ou criar Principal no primeiro cadastro. Recusar ambiguidade entre locais ativos.
- Exigir saldo zero e ausência de aprovação PENDING para PRODUCT antes de inativar. Sem reativação nesta entrega.
- O motor de estoque deverá bloquear o mesmo produto, conferir active e aplicar a unidade antes de movimentar. Alinhar a referência de pendências com o módulo de aprovações.

## 22/12/2026 — #10 e #11 Estoque

O backend da develop permite entrada, saída, retorno de cliente apto ao estoque
e devolução a fornecedor. POST e GET em /api/v1/organizations/{org}/stock-movements.
O POST exige Idempotency-Key e o GET filtra por productId. Contrato e matriz de
permissões em docs/engenharia/MOTOR_DE_ESTOQUE.md. Migrações V9 a V11 detalhadas
em docs/engenharia/MODELAGEM_DE_DADOS.md.

Para alinhamento com a equipe ficam os códigos de motivo, a confirmação direta
por quem tem APPROVE_CHANGE e o tratamento futuro de avarias. Propostas de
funcionários e decisões sobre pendências ficam para o fluxo de aprovação.

## 22/12/2026 — #12 Perdas, contagens e aprovações

Solicitações de LOSS e COUNT_ADJUSTMENT entram pendentes, com motivo e saldo
de referência. O dono e o gerente decidem. A autoaprovação é identificada no
relatório do dono. Funcionários não decidem. Movimentos posteriores à contagem
exigem nova conferência. Não há ajuste automático de contagem desatualizada.

Rotas sob /api/v1/organizations/{org}/approval-requests. Contrato em
docs/engenharia/MOTOR_DE_ESTOQUE.md e esquema V12 em MODELAGEM_DE_DADOS.md.
O fluxo de devoluções do #11 permanece separado. A tela de aprovação e o
relatório visual são tarefas de frontend.

## 22/12/2026 — #13 Dashboard descritivo

GET /api/v1/organizations/{org}/dashboard?from=2026-12-01&to=2026-12-22
exige sessão da empresa e DASHBOARD_READ. A V13 concede a permissão ao
dono. Indicadores de gerente e funcionário continuam em definição no PRD.
Datas ISO são inclusivas em America/Sao_Paulo. Sem to, usa hoje. Sem from,
usa os últimos 30 dias terminando em to. Intervalo invertido retorna 400.

| Campo | Como interpretar |
| --- | --- |
| activeProducts, adequateCount | Produtos ativos e quantos estão acima do mínimo |
| lowStockCount, lowStock | Saldo positivo menor ou igual ao mínimo |
| zeroStockCount, zeroStock | Saldo zero, inclusive quando o mínimo também é zero |
| withoutMovementsCount, withoutMovements | Ativos atuais sem registro no período |
| movementCount | Total de movimentos confirmados no intervalo |
| recentMovements, lastMovement | Até dez registros mais recentes e o último, por data de registro e ID |
| byUnit | Entradas, saídas, vendas e até dez produtos mais vendidos por unidade |

O filtro considera created_at, data de registro do movimento confirmado.
O saldo atual não é uma fotografia retroativa. Os alertas usam stockStatus
do catálogo. Inativação retira o produto dos alertas, preservando o histórico.
Sem movimentos, as listas do período ficam vazias e lastMovement é nulo.

Em cada unidade, incoming e outgoing representam quantidades físicas.
sold é a parcela de outgoing registrada como EXIT com motivo SALE.
topSales ordena por quantidade vendida decrescente e ID crescente em empate.
Perdas, uso interno, devoluções e ajustes não contam como vendas.
Ausência de movimento não implica ausência de demanda.

## 22/12/2026 — #14 Auditoria e idempotência

- Auditoria transacional para movimentos, propostas, decisões, cadastro e
  edição de produtos, inativação, categorias, nome da empresa e equipe.
- Reenvio de movimento e proposta com Idempotency-Key. Decisão identificada
  pela solicitação. Divergência de conteúdo ou ator retorna conflito.
- X-Correlation-ID para diagnóstico de falhas HTTP. Ver MOTOR_DE_ESTOQUE.md
  e MODELAGEM_DE_DADOS.md. A compensação vinculada continua como proposta.
