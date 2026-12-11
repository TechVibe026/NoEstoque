---
title: DOCUMENTO DE REQUISITOS DO PRODUTO
---

PRD com especificação funcional • Versão 0.6 • 5 de outubro de 2026

<img src="assets/media/image1.png" style="width:5.06321in;height:1.36477in" />

<img src="assets/media/image2.png" style="width:3.7931in;height:0.84115in" />

Outubro de 2026

**SUMÁRIO**

1 Visão do produto e escopo

2 Usuários e permissões

3 Produtos e movimentações

4 Conferência e aprovação

5 Regras de integridade

6 Experiência web e PWA

7 Indicadores e evolução das análises

8 Critérios de aceite

9 Entregas e referência técnica

10 Decisões pendentes e referências

# 1 Visão do produto e escopo

O NoEstoque é um sistema de controle de estoque da TechVibe para pequenos negócios. Donos, gerentes e funcionários poderão registrar produtos e movimentações, consultar saldos e acompanhar itens que precisam de atenção pelo computador ou celular, conforme suas permissões.

Este PRD define a proposta do MVP e os resultados esperados. A versão 0.6 incorpora as decisões de 5 de outubro de 2026: perfil Gerente opcional, gestão de acessos de funcionários pelo gerente, aprovações pelo gerente inclusive de ocorrências próprias e relatório interno de aprovações para o dono. As demais regras em revisão permanecem na seção 10.

## Problema e resultado esperado

O produto busca reduzir a dificuldade de manter o saldo atualizado, investigar diferenças e perceber a necessidade de reposição. As dores foram identificadas em pesquisa exploratória; sua importância para os primeiros usuários ainda precisa ser validada.

Fluxo principal: cadastrar produto → registrar entrada → registrar saída → conferir saldo e histórico. A primeira entrega funcional será cadastro e listagem integrados ao banco.

## Abrangência do MVP

A base será generalista, com um único local de estoque por negócio. Inclui produtos, movimentações, histórico, estoque mínimo, acessos individuais, perfil Gerente opcional, conferência com aprovação, relatório de aprovações para o dono, dashboard descritivo e PWA conectado.

## Fora da primeira versão

- Financeiro, DDA, integração bancária, emissão fiscal, ponto de venda e compras completas.

- Múltiplos depósitos, transferências, marketplaces, lotes, validade, receitas e números de série.

- Conversão de unidades, aplicativos nativos, sincronização offline, análises avançadas e cobrança de assinaturas.

A operação SaaS para várias empresas é uma evolução. O isolamento entre clientes será obrigatório antes dessa disponibilização.

# 2 Usuários e permissões

Cada pessoa terá acesso individual. O dono administra o negócio e pode realizar todas as operações previstas. O gerente é opcional e pode conduzir as atividades autorizadas na ausência do dono. O funcionário executa as atividades diárias conforme suas permissões. Um negócio pode operar somente com dono e funcionários. Nenhum perfil pode apagar histórico ou contornar regras de saldo.

| **Operação**                                       | **Funcionário** | **Gerente**         | **Dono**      |
|----------------------------------------------------|-----------------|---------------------|---------------|
| Consultar produtos, saldo e alertas                | Sim             | Sim                 | Sim           |
| Cadastrar e editar dados básicos                   | Sim¹            | A definir³          | Sim           |
| Registrar entradas e saídas comuns                 | Sim             | Sim                 | Sim           |
| Consultar histórico operacional                    | Sim             | Sim                 | Sim           |
| Registrar contagem e propor ajustes                | Sim             | Sim                 | Sim           |
| Informar perdas, avarias e devoluções              | Propor¹         | Registrar e aprovar | Confirmar     |
| Aprovar ou rejeitar propostas                      | Não             | Sim                 | Sim           |
| Aprovar ocorrência registrada pelo próprio gerente | Não             | Sim, com rastreio   | Sim           |
| Alterar mínimo e inativar produtos                 | Não             | A definir³          | Sim           |
| Criar e desativar acessos de funcionários          | Não             | Sim                 | Sim           |
| Nomear ou remover gerentes                         | Não             | Não                 | Sim           |
| Alterar acesso do dono ou elevar o próprio perfil  | Não             | Não                 | Não se aplica |
| Gerenciar configurações da empresa                 | Não             | Não                 | Sim           |
| Acessar todas as análises                          | Não²            | A definir³          | Sim           |
| Consultar relatório de aprovações                  | Não previsto    | Não definido³       | Sim           |

¹ Cadastro/edição pelo funcionário e abrangência da aprovação obrigatória das ocorrências permanecem em revisão. ² Indicadores do funcionário ainda serão definidos. ³ Cadastro/edição, mínimo, inativação e análises do gerente não foram fechados nesta revisão; o acesso ao relatório por outros perfis além do dono também não foi definido.

## RF08 Controle de acesso

As permissões devem ser verificadas no backend em cada operação protegida. Ocultar um botão não substitui essa verificação. O gerente pode criar e desativar acessos de funcionários; apenas o dono nomeia ou remove gerentes. Gerente e funcionário não podem elevar o próprio perfil nem alterar o acesso do dono. A desativação de um acesso preserva a autoria e o histórico das operações.

## Responsabilidade por registros

Entradas, saídas, contagens, aprovações, rejeições e correções devem identificar o usuário responsável. A consulta ao histórico deve permitir compreender quem realizou cada ação e quando ela ocorreu.

# 3 Produtos e movimentações

## RF01 Gerenciar produtos

Cadastrar nome, SKU, unidade de medida e estoque mínimo; listar, buscar e editar informações cadastrais. Mostrar situação ativa ou inativa, saldo e datas de criação e atualização. O formulário cadastral não permite editar saldo.

O produto começa com saldo zero. Qualquer estoque inicial deve ser registrado como entrada. A inativação preserva histórico e impede movimentações comuns; a proposta inicial exige saldo zero e ausência de pendências.

## Quantidades e medidas

Cada produto utiliza uma unidade de estoque. Unidade e peça aceitam inteiros; medidas fracionáveis, como kg, litro e metro, aceitam até três casas decimais. Esse limite é proposto para revisão. Valores com precisão excedente devem ser recusados, sem arredondamento silencioso.

Conversões entre caixa, pacote, unidade ou outras medidas ficam fora do MVP. A unidade não poderá mudar depois que houver movimentações.

## RF02 Registrar entradas e saídas

Registrar produto, tipo, quantidade positiva, motivo, data/hora de ocorrência, data/hora de registro e usuário. Distinguir recebimentos, vendas, uso interno, perdas, avarias, devoluções e ajustes.

Após confirmação, a movimentação e o saldo correspondente devem ficar disponíveis de forma consistente. Saídas acima do saldo são recusadas. Os motivos sujeitos a aprovação seguem o fluxo da seção 4.

## RF03 Consultar histórico e corrigir registros

Consultar movimentações por produto e período, com quantidade, motivo, datas e responsável. Registros confirmados não podem ser apagados ou reescritos. Correções geram uma operação rastreável vinculada ao registro original quando aplicável. O fluxo de correção será detalhado antes de implementá-lo.

# 4 Conferência e aprovação

## RF04 Conferir estoque físico

O funcionário, o gerente ou o dono informa a quantidade contada. O sistema compara essa quantidade com o saldo de referência e apresenta a diferença para análise. Registrar a contagem não altera o saldo automaticamente.

O funcionário propõe o ajuste; o gerente ou o dono pode aprovar ou rejeitar. O gerente pode aprovar um ajuste que ele mesmo registrou. Antes da confirmação, o sistema revalida o saldo e considera movimentações ocorridas depois da contagem. O tratamento dessa conciliação será definido no fluxo funcional e no TRD.

## RF05 Registrar ocorrências

Funcionários podem propor perdas, avarias e devoluções. Gerente e dono podem confirmar ou rejeitar, preservando autor, motivo, data e decisão. O gerente pode aprovar ocorrências que ele mesmo registrou, sem depender do dono. A abrangência da aprovação obrigatória para todos esses motivos permanece em revisão; a autonomia do gerente para aprovar já está definida.

Uma devolução precisa identificar sua direção: retorno de cliente ao estoque ou saída para fornecedor. A condição de uso de produtos devolvidos deve ser considerada; o tratamento de itens danificados permanece pendente.

## Estados e efeitos no saldo

| **Estado** | **Efeito esperado**                                       |
|------------|-----------------------------------------------------------|
| Pendente   | Registra a proposta e aguarda decisão; saldo inalterado.  |
| Aprovada   | Após revalidação, gera uma única movimentação confirmada. |
| Rejeitada  | Preserva a proposta e a decisão; saldo inalterado.        |

## Caminho de aprovação

Informar ocorrência ou contagem → revisar diferença e motivo → enviar proposta → gerente ou dono analisar → revalidar condições → aprovar ou rejeitar → consultar decisão e histórico.

O fluxo deve explicar situações em que uma proposta não pode ser aprovada, como saldo insuficiente ou informações desatualizadas, sem indicar sucesso indevidamente.

## RF10 Consultar relatório de aprovações

O dono terá acesso a um relatório de aprovações dentro do NoEstoque, com filtros por período e gerente. O relatório deve permitir consultar produto, tipo de ocorrência, quantidade, motivo, autor do registro, responsável pela decisão, datas e horários e a alteração realizada no estoque.

Quando o gerente registrar e aprovar a mesma ocorrência, exibir o destaque “Registrado e aprovado pela mesma pessoa”. Preservar o vínculo entre ocorrência, decisão e movimentação confirmada. Uma rejeição deve indicar que não houve alteração de saldo. O relatório permite acompanhamento posterior e não exige aprovação adicional do dono.

O relatório estará disponível na aplicação. Não haverá envio automático por e-mail ou WhatsApp no MVP. A autonomia do gerente não dispensa permissões, revalidação de saldo, prevenção de duplicidade nem preservação do histórico.

# 5 Regras de integridade

As regras abaixo valem para todos os perfis e devem ser verificadas no backend. Elas sustentam o saldo, o histórico e a confiança nas análises.

| **Código** | **Regra**                                                                                                         |
|------------|-------------------------------------------------------------------------------------------------------------------|
| RN01       | SKU único dentro do negócio.                                                                                      |
| RN02       | Saldo inicial zero; estoque inicial registrado por entrada.                                                       |
| RN03       | Quantidade positiva e compatível com unidade e precisão.                                                          |
| RN04       | Estoque mínimo igual ou superior a zero.                                                                          |
| RN05       | Saída não pode gerar saldo negativo, inclusive com operações simultâneas.                                         |
| RN06       | Somente movimentações confirmadas alteram saldo.                                                                  |
| RN07       | Reenvio da mesma operação não pode duplicar movimentações.                                                        |
| RN08       | Movimentação confirmada é preservada; correção é rastreável.                                                      |
| RN09       | Unidade imutável após movimentações; inativo preserva histórico.                                                  |
| RN10       | Aprovação revalida dados e registra responsável e data, inclusive quando o gerente aprova uma ocorrência própria. |

## RF06 Sinalizar estoque mínimo

O dono configura o mínimo de cada produto; a permissão do gerente para essa ação permanece a definir. O sistema distingue saldo zero, saldo menor ou igual ao mínimo e saldo acima do mínimo. Essas condições devem ser visíveis nas consultas e no dashboard.

Os alertas serão internos à aplicação. E-mail, WhatsApp e notificações push não estão incluídos no MVP.

## Consistência das correções

Uma diferença de contagem não autoriza sobrescrever o saldo. O ajuste aprovado precisa produzir uma movimentação identificável. Tentativas recusadas ou propostas rejeitadas não geram alteração de quantidade.

# 6 Experiência web e PWA

## RF09 Operar no computador e no celular

A aplicação será web responsiva com PWA instalável nos navegadores compatíveis. A experiência inclui controles adequados ao toque, busca acessível e formulários com mensagens compreensíveis. A responsividade será considerada desde a primeira entrega.

Prever estados de carregamento, vazio, sucesso e erro. A identidade visual utiliza o logo aprovado do NoEstoque. A instalação não significa disponibilidade de operação offline.

## Configurações da empresa — decisão de 10/12/2026

Daniel e João aprovaram a identificação individual da empresa
sem descaracterizar a identidade visual do NoEstoque.

A funcionalidade contempla:

- Edição do nome da empresa.
- Seleção e pré-visualização de logotipo próprio.
- Salvar e cancelar alterações.
- Restaurar o logotipo padrão.
- Gerenciamento exclusivo pelo perfil Dono.
- Validação de dados e autorização pelo backend.

A marca, a paleta e a identidade visual do NoEstoque
permanecem padronizadas.

White-label e personalização de paletas não integram a V1.

Critérios de aceite:

- O dono consegue editar e consultar a identificação da empresa.
- Alterações confirmadas permanecem após recarregar.
- Gerentes e funcionários não podem alterar configurações,
  inclusive por acesso direto à API.
- Imagens inválidas são recusadas.
- Falhas do servidor não geram confirmação falsa de sucesso.
- A interface permanece utilizável no computador e celular.

O contrato de armazenamento do logotipo e os limites
definitivos de imagem serão definidos durante a integração.

A validação demonstrativa do frontend não representa
aceite definitivo da persistência ou autorização.

## Conexão e confirmação

O MVP exige conexão para operar o estoque. Uma movimentação só aparece como concluída após confirmação do servidor. Quando a resposta fica incerta, o sistema deve permitir verificar o resultado sem estimular um lançamento duplicado.

## Requisitos não funcionais

| **Código** | **Requisito e verificação**                                                               |
|------------|-------------------------------------------------------------------------------------------|
| RNF01      | Segurança: autenticação para dados reais, permissões no backend e credenciais protegidas. |
| RNF02      | Integridade: preservar precisão decimal, consistência, autoria e histórico.               |
| RNF03      | Usabilidade: operação no celular, linguagem clara e estados compreensíveis.               |
| RNF04      | Acessibilidade: navegação por teclado, identificação dos campos e mensagens acessíveis.   |
| RNF05      | Recuperação: backup e restauração verificados antes de uso externo.                       |
| RNF06      | Desempenho: metas e cenários de carga a definir no TRD; não há SLA aprovado nesta versão. |

Os dispositivos e navegadores de referência serão definidos antes dos testes finais. A compatibilidade do PWA deverá ser verificada nesses ambientes.

# 7 Indicadores e evolução das análises

## RF07 Consultar indicadores descritivos

O dashboard mostrará entradas e saídas por período, produtos com maior quantidade de saídas por venda, itens abaixo do mínimo ou sem estoque, última movimentação e produtos sem movimentação no período selecionado.

Os indicadores usam movimentações confirmadas e respeitam os filtros. Vendas devem ser diferenciadas de perdas e uso interno. Quantidades em unidades incompatíveis não serão somadas ou comparadas como equivalentes.

Ausência de movimentação é um sinal para investigação. Não comprova automaticamente falta de demanda, sobretudo quando o produto estava indisponível.

## As quatro análises

| **Tipo**    | **Pergunta e aplicação**                                             | **Etapa** |
|-------------|----------------------------------------------------------------------|-----------|
| Descritiva  | O que aconteceu? Saldo, entradas, saídas e itens parados.            | MVP       |
| Diagnóstica | O que pode explicar o resultado? Investigar diferenças e tendências. | Evolução  |
| Preditiva   | O que pode acontecer? Estimar demanda e risco de falta.              | Evolução  |
| Prescritiva | O que fazer? Sugerir reposição e prioridades.                        | Evolução  |

## Condições para evolução

Previsões dependerão de histórico adequado e avaliação de desempenho. Devem informar período, incerteza e insuficiência de dados. Períodos sem estoque precisam ser considerados; associações não serão apresentadas como causas comprovadas.

Sugestões de reposição dependem também do prazo do fornecedor e das reposições previstas. O sistema não executará compras automaticamente. Python poderá apoiar essas análises conforme a necessidade.

# 8 Critérios de aceite

Os critérios conectam os requisitos a resultados verificáveis. A validação combina testes automatizados, testes de integração e uso no computador e celular.

| **Referência**        | **Cenário e resultado esperado**                                                                                                                                                                       |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| CA01 • RF01           | Produto válido persiste e aparece na listagem após recarregar.                                                                                                                                         |
| CA02 • RF01           | SKU repetido e fração incompatível com a unidade são recusados.                                                                                                                                        |
| CA03 • RF02           | Entrada de 10 e saída de 3 deixam saldo 7 e histórico correspondente.                                                                                                                                  |
| CA04 • RF02           | Entrada de 0,250 kg mantém a quantidade exata.                                                                                                                                                         |
| CA05 • RF02           | Saída acima do saldo não altera dados; saídas simultâneas não geram saldo negativo.                                                                                                                    |
| CA06 • RF02           | Reenvio da mesma operação não gera duplicidade.                                                                                                                                                        |
| CA07 • RF03           | Correção preserva o original e identifica vínculo, autor e motivo.                                                                                                                                     |
| CA08 • RF04 RF05      | Proposta pendente ou rejeitada não altera saldo; aprovação válida gera uma operação.                                                                                                                   |
| CA09 • RF04           | Movimentação após contagem é considerada antes de aprovar ajuste.                                                                                                                                      |
| CA10 • RF06 RF07      | Alertas e indicadores correspondem ao saldo, mínimo, motivos e filtros.                                                                                                                                |
| CA11 • RF08           | Funcionário não aprova ajustes nem obtém acesso direto pela API.                                                                                                                                       |
| CA12 • RF09           | Fluxo principal utilizável no celular; falha de rede não gera sucesso falso.                                                                                                                           |
| CA13 • RF09           | Instalação e abertura do PWA verificadas nos navegadores de referência.                                                                                                                                |
| CA14 • RNF05          | Backup restaurado em ambiente de teste antes do uso externo.                                                                                                                                           |
| CA15 • RF08           | Negócio sem gerente continua operando com dono e funcionários; todas as operações previstas permanecem disponíveis ao dono.                                                                            |
| CA16 • RF08           | Gerente cria e desativa acessos de funcionários sem apagar histórico; não nomeia gerentes, não altera o dono nem eleva o próprio perfil, inclusive por acesso direto à API.                            |
| CA17 • RF04 RF05 RF10 | Gerente aprova ocorrência própria sem aprovação adicional do dono; validações são aplicadas, uma única movimentação é confirmada e o relatório destaca a mesma pessoa no registro e na aprovação.      |
| CA18 • RF10           | Dono consulta relatório por período e gerente com produto, tipo, quantidade, motivo, responsáveis, datas e efeito no saldo; proposta rejeitada não altera saldo e os registros permanecem rastreáveis. |
| CA19 • RF10           | Relatório é consultado dentro da aplicação, sem envio automático por e-mail ou WhatsApp; acesso sem permissão é recusado pelo backend.                                                                 |

O MVP será concluído após aprovação dos testes pertinentes, revisão do código e validação dos fluxos. João e Daniel deverão conseguir executá-lo pelo README e explicar o que foi entregue.

# 9 Entregas e referência técnica

## Sequência de entregas

| **Entrega**             | **Resultado**                                                                                                            |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------|
| 1 Produtos              | Estrutura executável, cadastro e listagem integrados ao banco.                                                           |
| 2 Movimentações         | Entradas, saídas, saldo, validações e histórico.                                                                         |
| 3 Acessos e conferência | Usuários, perfis dono/gerente/funcionário, permissões, contagens, propostas, aprovações e relatório interno para o dono. |
| 4 Visibilidade e PWA    | Estoque mínimo, dashboard, instalação e revisão do uso no celular.                                                       |
| 5 Consolidação          | Testes completos, acessibilidade, documentação e recuperação.                                                            |

A sequência detalhada e suas dependências serão refinadas no plano de implementação. Não há data final comprometida. Novas ideias entram na evolução até que uma decisão explícita altere o MVP.

## Tecnologias planejadas

Frontend: Angular, TypeScript, HTML semântico, Sass e Angular Material. Backend: Java, Spring Boot, Spring Web, Bean Validation e Spring Data JPA. Banco PostgreSQL, migrations Flyway e documentação OpenAPI.

Testes: JUnit, Mockito quando necessário, Testcontainers e Playwright, além da ferramenta compatível com Angular. Ambiente: Docker Compose para PostgreSQL, Git, GitHub, GitHub Actions e Trello. VS Code, IntelliJ opcional e DBeaver apoiam o desenvolvimento.

O dashboard será exibido no Angular. Python é uma possibilidade para análises futuras, sem dependência obrigatória no dashboard inicial. Versões e arquitetura pertencem ao TRD.

## Divisão de trabalho e documentação

João cuida do backend, banco, regras, API e testes de sua frente. Daniel cuida das telas, responsividade, PWA e integração. Ambos definem contratos, revisam, documentam e testam o fluxo completo.

Ordem dos documentos oficiais: PRD → Navegação (Fluxos do aplicativo) → UI/UX → Schema do Banco → TRD. O plano de implementação detalhará as entregas a partir dessa documentação.

# 10 Decisões pendentes e referências

## Decisões para a revisão da dupla

- Confirmar as unidades aceitas e o limite de três casas decimais.

- Confirmar cadastro e edição de produtos por funcionários e a exigência de aprovação para perdas, avarias e devoluções.

- Definir indicadores acessíveis ao funcionário e tratamento de devoluções danificadas.

- Definir as demais permissões do gerente: cadastro e edição de produtos, alteração de mínimo, inativação e indicadores; definir eventual acesso ao relatório por outros perfis além do dono.

- Detalhar correções e conciliação de contagens com movimentações posteriores.

- Definir metas de desempenho, facilidade de uso e dispositivos de referência.

Esses pontos devem ser resolvidos antes das funcionalidades correspondentes. As hipóteses de problema serão validadas com futuros usuários, sem impedir a preparação da primeira entrega.

## Controle de revisão

A versão 0.5 reorganizou a proposta em dez seções e associou requisitos a critérios de aceite. A versão 0.6 registra as decisões confirmadas por Daniel em 5 de outubro de 2026: gerente opcional no MVP, gestão de acessos de funcionários, aprovação de ocorrências próprias e relatório interno de aprovações para o dono. O objetivo é permitir operação autônoma na ausência do dono com rastreabilidade. O impacto inclui matriz de permissões, RF04/RF05/RF08, novo RF10 e critérios CA15–CA19. As demais pendências permanecem em revisão.

Fluxos do aplicativo, UI/UX, Schema do Banco e TRD deverão refletir esta revisão nas próximas atualizações. Esta alteração do PRD não representa atualização ou aprovação automática desses documentos. Alterações futuras deverão indicar decisão, motivo e impacto no escopo.

## Referências de apresentação e estrutura

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. ABNT NBR 14724:2024. Informação e documentação — Trabalhos acadêmicos — Apresentação. Rio de Janeiro: ABNT, 2024.

SMARTSHEET. Free Functional Specification Templates. Disponível em: https://www.smartsheet.com/free-functional-specification-templates. Acesso em: 29 set. 2026.

A apresentação utiliza A4, margens superior e esquerda de 3 cm, inferior e direita de 2 cm, corpo 12 e espaçamento 1,5. É uma adaptação ao documento técnico. Logos e numeração centralizada no rodapé seguem a preferência da dupla; não se declara conformidade acadêmica integral.
