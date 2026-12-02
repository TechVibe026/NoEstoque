# NoEstoque — Status atual

Atualização: 01/12/2026 | Sessão de documentação | Branch develop

## Estado confirmado nesta sessão
- Documentação de produto adicionada: PRD v0.6, fluxos, navegação e duas imagens.
- Seis documentos de engenharia preparados e commitados. Primeira versão; propostas técnicas ainda sujeitas a alinhamento.
- Commits locais confirmados: `181e4e7`, `344eef7`, `cf3ccd9`. Push ainda não confirmado.
- Documentação de desenvolvimento em preparação; seu commit ainda não confirmado.

## Estado funcional conhecido (revalidar no código)
Frontend Angular: catálogo com cadastro/edição, busca, filtros e inativação; layout responsivo e dashboard com dados demonstrativos. Backend Spring Boot: estrutura inicial e endpoint de saúde. Integração real de catálogo, persistência, autenticação e motor de estoque não confirmadas como concluídas. Não houve build ou testes nesta sessão de documentação.

## Alterações locais a preservar
Último status compartilhado antes dos commits de documentação mostrou alterações em `frontend/angular.json`, `frontend/package-lock.json`, `frontend/package.json`, `frontend/src/app/app.config.ts`, `frontend/src/app/pages/dashboard/dashboard.scss`, `frontend/src/index.html` e novos `frontend/ngsw-config.json`, `frontend/public/icons/`, `frontend/public/manifest.webmanifest`. Não foram incluídas nos três commits de documentação. Revalidar com Git antes de qualquer ação; origem e estado funcional dessas mudanças ainda precisam ser conferidos.

## Pendências e próximos passos
1. Conferir e versionar os três documentos de desenvolvimento; verificar Git antes do push.
2. Alinhar com João a documentação de engenharia e divergências dos fluxos antigos com PRD v0.6, especialmente perfil gerente e aprovações.
3. Revisar Trello e código real, preservando o planejamento original; não marcar cartões concluídos apenas pela existência de documentos.
4. Diagnosticar alterações pendentes do frontend/PWA separadamente.
5. Priorizar contratos de API, PostgreSQL/Flyway, isolamento por empresa, catálogo persistente e segurança conforme dependências e divisão de trabalho acordadas. Motor de estoque será desenvolvido após fundações necessárias.

Decisões abertas incluem precisão, identificadores, permissões detalhadas, reconciliação de contagem e demais itens registrados na engenharia. Nenhuma migration ou implementação do motor foi criada nesta sessão.

## Referências
Consultar `CONTEXTO_IA.md`, documentos de produto e engenharia e o histórico. Este arquivo deve ser substituído na próxima atualização, não acumular sessões.
