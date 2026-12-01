---
title: DOCUMENTO DE NAVEGAÇÃO
---

NoEstoque • Fluxos de navegação • Versão 0.1

<img src="assets/media/image1.png" style="width:5.06321in;height:1.36477in" />

<img src="assets/media/image2.png" style="width:3.7931in;height:0.84115in" />

Outubro de 2026

SUMÁRIO

[**1 Objetivo e situação do documento**](#objetivo-e-situação-do-documento)

[**2 Organização geral por perfil**](#organização-geral-por-perfil)

> [2.1 Visão geral do dono](#visão-geral-do-dono)
>
> [2.2 Produtos para o funcionário](#produtos-para-o-funcionário)

[**3 Comportamentos comuns aos fluxos**](#comportamentos-comuns-aos-fluxos)

[**4 Fluxo 1 Acesso ao sistema**](#fluxo-1-acesso-ao-sistema)

[**5 Fluxo 2 Produtos**](#fluxo-2-produtos)

> [5.1 Consulta](#consulta)
>
> [5.2 Cadastro](#cadastro)
>
> [5.3 Edição](#edição)
>
> [5.4 Inativação](#inativação)

[**6 Fluxo 3 Entrada no estoque**](#fluxo-3-entrada-no-estoque)

[**7 Fluxo 4 Saída do estoque**](#fluxo-4-saída-do-estoque)

[**8 Fluxo 5 Conferência de estoque**](#fluxo-5-conferência-de-estoque)

[**9 Fluxo 6 Perdas, avarias e devoluções**](#fluxo-6-perdas-avarias-e-devoluções)

[**10 Fluxo 7 Acompanhamento**](#fluxo-7-acompanhamento)

> [10.1 Correções](#correções)

[**11 Fluxo 8 Administração**](#fluxo-8-administração)

[**12 Fluxo 9 Aprovações**](#fluxo-9-aprovações)

[**13 Pendências para fechamento**](#pendências-para-fechamento)

[**14 Revisão e continuidade**](#revisão-e-continuidade)

> [14.1 Registro desta versão](#registro-desta-versão)

**Versão:** 0.1 — primeira versão para revisão de Daniel e João

**Data:** 2 de outubro de 2026

**Referência funcional:** PRD do NoEstoque v0.5

**Sequência oficial:** PRD → Navegação → UI/UX → Schema do Banco → TRD

# 1 Objetivo e situação do documento

Este documento descreve como dono e funcionário percorrem as atividades do NoEstoque: pontos de entrada, áreas necessárias, ações, decisões, resultados e situações de erro. Foi consolidado a partir do PRD, da proposta de oito fluxos enviada por Daniel e da discussão de cada fluxo nesta conversa.

A estrutura passa a ter nove grupos, com Aprovações explicitado separadamente. Esses grupos organizam o documento; não representam necessariamente nove telas ou nove opções no menu.

Estão acordados nesta conversa os destinos após o login: **Visão geral para o dono e Produtos para o funcionário**. As regras do PRD continuam valendo. As pendências nele identificadas não foram resolvidas pelos aceites dos resumos de fluxo.

As áreas e formulários descritos abaixo são necessários aos caminhos discutidos. A disposição final em páginas, painéis ou diálogos será trabalhada em UI/UX. Nomes de rotas, endpoints, mecanismos de autenticação e soluções técnicas serão detalhados posteriormente.

Os pontos de entrada, retornos e mensagens sugeridos nesta primeira versão estão sujeitos à revisão. Não representam implementação ou testes já realizados.

# 2 Organização geral por perfil

Quadro 1 – Perfis e atividades

| **Perfil**  | **Destino após login** | **Atividades disponíveis**                                                                                                                                                   |
|-------------|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Dono        | Visão geral            | Consultar estoque e análises, operar produtos e movimentações, registrar contagens, analisar propostas e administrar usuários e configurações                                |
| Funcionário | Produtos               | Consultar produtos, saldo, alertas e histórico; registrar entradas e saídas comuns; registrar contagens e propor ajustes; informar ocorrências conforme as regras em revisão |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

Cadastro e edição pelo funcionário permanecem pendentes. Estoque mínimo e inativação são exclusivos do dono. Funcionário não aprova propostas nem gerencia usuários ou configurações. Os indicadores disponíveis ao funcionário ainda serão definidos.

## 2.1 Visão geral do dono

Reúne os indicadores descritivos do PRD: entradas e saídas por período, produtos com maior quantidade de saídas por venda, itens no mínimo ou abaixo dele e sem estoque, última movimentação e produtos sem movimentação no período selecionado.

Organização discutida: destacar primeiro os itens que precisam de atenção e depois o resumo do período. Incluir acesso às propostas pendentes de aprovação. A composição visual e os atalhos exatos serão revisados em UI/UX.

## 2.2 Produtos para o funcionário

Prioriza busca, consulta de saldo e acesso às operações diárias. O acompanhamento da decisão sobre propostas precisa estar acessível. “Minhas propostas” foi sugerido como nome para esse acesso; sua localização e o alcance da consulta ainda serão detalhados.

# 3 Comportamentos comuns aos fluxos

- **Permissão:** cada operação protegida é validada no servidor. Esconder botões não garante proteção. Um acesso indevido não deve exibir dados restritos nem executar a ação.

- **Estados:** consultas e formulários preveem carregamento, vazio, sucesso e erro. Resultado vazio deve ser distinguido de falha ao carregar.

- **Confirmação:** mostrar sucesso somente após confirmação do servidor. Uma prévia de saldo não é saldo confirmado.

- **Resposta incerta:** quando uma operação foi enviada, mas não houve resposta conclusiva, orientar a verificação do resultado. Não afirmar que falhou nem estimular um novo lançamento. O mecanismo de identificação e consulta será detalhado no TRD.

- **Reenvio:** a mesma operação não pode gerar movimentações duplicadas, inclusive após falha de conexão.

- **Cancelamento antes do envio:** proposta de navegação desta versão: retornar à área de origem sem registrar a operação. Após envio, sair da tela não deve ser tratado como cancelamento de algo que o servidor pode ter confirmado.

- **Retornos:** proposta de navegação desta versão: permitir voltar à consulta de origem e, após uma operação confirmada, consultar o registro e o saldo atualizado.

- **Integridade:** formulários cadastrais não alteram saldo. Movimentações confirmadas são preservadas; correções têm registro rastreável.

- **Web e PWA:** os mesmos caminhos precisam funcionar no computador e celular, com teclado, identificação dos campos e mensagens acessíveis. O PWA exige conexão para operar o estoque; instalação não implica operação offline.

# 4 Fluxo 1 Acesso ao sistema

**Quem executa:** dono e funcionário.

**Ponto de entrada:** abertura da aplicação para realizar o login.

**Áreas:** login e destino correspondente ao perfil. Recuperação de acesso a detalhar.

**Referências:** RF08, RF09 e RNF01.

**Caminho principal:** abrir o sistema → informar dados de acesso → enviar → validar → identificar perfil → abrir Visão geral ou Produtos.

Quadro 2 – Resultados do acesso

| **Situação**                                 | **Resultado**                                            |
|----------------------------------------------|----------------------------------------------------------|
| Dados válidos e perfil dono                  | Abrir Visão geral                                        |
| Dados válidos e perfil funcionário           | Abrir Produtos                                           |
| Dados inválidos                              | Permanecer no login e apresentar mensagem compreensível  |
| Falha de conexão                             | Informar a falha e permitir nova tentativa               |
| Tentativa de acesso a operação não permitida | Bloquear o acesso; a validação ocorre também no servidor |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

**Pendências:** e-mail ou nome de usuário como identificação; mecanismo de autenticação; recuperação de acesso; criação inicial das contas. Encerramento e expiração da sessão também precisam ser detalhados antes de fechar esse fluxo. Não há cadastro público de usuários definido.

# 5 Fluxo 2 Produtos

**Quem executa:** dono e funcionário para consultas; dono para mínimo e inativação; cadastro e edição pelo funcionário em revisão.

**Ponto de entrada:** área Produtos. É o destino inicial do funcionário.

**Áreas:** listagem e busca, detalhes, cadastro, edição e confirmação de inativação.

**Referências:** RF01, RF03, RF06, RF08; RN01–RN04 e RN09; CA01 e CA02.

## 5.1 Consulta

Abrir Produtos → buscar ou selecionar um produto → consultar nome, SKU, unidade, situação ativa/inativa, saldo, mínimo e datas → acessar histórico ou uma operação permitida.

Sem produtos ou sem resultados, informar o estado vazio. Em falha de carregamento, mostrar erro e permitir nova tentativa.

## 5.2 Cadastro

Abrir cadastro → informar nome, SKU, unidade de medida e estoque mínimo conforme permissão → validar → salvar → confirmar persistência → consultar produto na listagem ou nos detalhes.

O produto começa com saldo zero. Estoque inicial é registrado pelo fluxo de Entrada. SKU repetido dentro do negócio, mínimo negativo e dados inválidos devem ser recusados com explicação.

Se o cadastro pelo funcionário for confirmado, definir como o mínimo será estabelecido sem conceder ao funcionário a permissão exclusiva do dono. Não presumir valor padrão ainda não acordado.

## 5.3 Edição

Abrir detalhes → editar dados permitidos → validar → salvar → consultar dados atualizados.

Saldo não é editável. Depois de haver movimentações, a unidade não pode ser alterada. As permissões são verificadas no servidor.

## 5.4 Inativação

Dono abre produto → solicita inativação → sistema verifica condições → confirma ou explica o impedimento.

A proposta do PRD exige saldo zero e ausência de pendências; permanece sujeita à revisão. Produto inativo mantém o histórico e não recebe movimentações comuns. A existência de reativação não foi definida.

# 6 Fluxo 3 Entrada no estoque

**Quem executa:** dono e funcionário para entradas comuns.

**Ponto de entrada:** ação Registrar entrada; localização do atalho a definir em UI/UX.

**Áreas:** formulário, revisão e resultado da entrada, com acesso ao histórico.

**Referências:** RF02, RF03 e RF09; RN02, RN03, RN06–RN09; CA03, CA04, CA06 e CA12.

**Caminho principal:** abrir Registrar entrada → selecionar produto ativo → informar quantidade, motivo e data/hora de ocorrência → revisar → confirmar → servidor validar e registrar → consultar saldo e histórico atualizados.

Usuário responsável e data/hora do registro são registrados pelo sistema. Quantidade deve ser positiva e compatível com a unidade. Unidade e peça aceitam inteiros; medidas fracionáveis seguem o limite proposto de até três casas decimais, ainda em revisão. Precisão excedente deve ser recusada, sem arredondamento silencioso.

Quadro 3 – Resultados da entrada

| **Situação**                              | **Resultado**                                       |
|-------------------------------------------|-----------------------------------------------------|
| Entrada confirmada                        | Atualizar saldo e histórico e mostrar sucesso       |
| Dados ou quantidade inválidos             | Explicar o problema e permitir correção             |
| Produto inativo ou permissão insuficiente | Impedir a entrada e explicar a restrição            |
| Resposta incerta                          | Orientar verificação do resultado antes de reenviar |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

Exemplo ilustrativo: saldo 5 + entrada 10 = saldo 15, após confirmação.

Devoluções e ajustes não devem ser usados como entradas comuns para contornar suas regras. Seguem os fluxos de Ocorrências e Conferência/Aprovações.

# 7 Fluxo 4 Saída do estoque

**Quem executa:** dono e funcionário para saídas comuns.

**Ponto de entrada:** ação Registrar saída; localização do atalho a definir em UI/UX.

**Áreas:** formulário, revisão e resultado da saída, com acesso ao histórico.

**Referências:** RF02, RF03 e RF09; RN03 e RN05–RN09; CA03, CA05, CA06 e CA12.

**Caminho principal:** abrir Registrar saída → selecionar produto ativo → informar quantidade, motivo e data/hora de ocorrência → revisar → confirmar → servidor revalidar permissão, quantidade e saldo → consultar resultado.

O sistema registra responsável e data/hora do registro. Diferenciar venda de uso interno e dos demais motivos previstos no PRD.

Quadro 4 – Resultados da saída

| **Situação**                              | **Resultado**                                                      |
|-------------------------------------------|--------------------------------------------------------------------|
| Saída válida e confirmada                 | Atualizar saldo e histórico                                        |
| Quantidade inválida                       | Apresentar erro e permitir correção                                |
| Saldo insuficiente na confirmação         | Recusar sem alterar saldo ou registrar movimentação confirmada     |
| Outra operação alterou o saldo            | Usar o saldo revalidado no servidor; nunca permitir saldo negativo |
| Produto inativo ou permissão insuficiente | Impedir a operação                                                 |
| Resposta incerta                          | Permitir verificar o resultado sem induzir duplicação              |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

Exemplo ilustrativo: saída de 12 com saldo 10 é recusada. A proteção também vale para saídas simultâneas.

Perdas, avarias e devoluções para fornecedor seguem o fluxo de Ocorrências e suas regras de aprovação.

# 8 Fluxo 5 Conferência de estoque

**Quem executa:** dono e funcionário para registrar contagens e propor ajustes; dono para aprovar.

**Ponto de entrada:** ação de conferência; localização a definir em UI/UX.

**Áreas:** seleção de produto, contagem, comparação, revisão da proposta e consulta do resultado.

**Referências:** RF04; RN06, RN08 e RN10; CA08 e CA09.

**Caminho principal:** selecionar produto → informar quantidade contada → comparar com saldo de referência → revisar resultado.

Quadro 5 – Caminhos da conferência

| **Situação**                            | **Caminho**                                                                 |
|-----------------------------------------|-----------------------------------------------------------------------------|
| Quantidade igual ao saldo de referência | Registrar contagem sem ajuste                                               |
| Quantidade diferente                    | Apresentar diferença → revisar motivo → enviar proposta de ajuste           |
| Proposta enviada                        | Registrar como pendente; saldo inalterado                                   |
| Quantidade informada inválida           | Explicar erro e permitir correção                                           |
| Falha ou resposta incerta               | Não indicar conclusão sem confirmação; verificar resultado quando aplicável |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

Exemplo ilustrativo: sistema mostra 10 e contagem encontra 8. Registrar a contagem não muda automaticamente o saldo para 8.

A decisão segue para Aprovações. Antes de aprovar, considerar movimentações posteriores à contagem. O método de conciliação permanece pendente no fluxo funcional e no TRD; não calcular um ajuste definitivo ignorando esse intervalo.

O dono também pode contar e propor ajustes. A interação exata para uma contagem realizada pelo próprio dono, incluindo eventual aprovação na mesma sequência, ainda deve ser detalhada; não há dispensa automática de revalidação.

# 9 Fluxo 6 Perdas, avarias e devoluções

**Quem executa:** funcionário propõe; dono confirma ou rejeita, conforme proposta atual do PRD. A abrangência da aprovação obrigatória permanece em revisão.

**Ponto de entrada:** registro de ocorrência.

**Áreas:** formulário, revisão, proposta e consulta da decisão.

**Referências:** RF05; RN03, RN05–RN08 e RN10; CA08.

**Caminho principal:** selecionar produto → escolher perda, avaria ou devolução → informar quantidade e motivo → revisar → enviar conforme perfil e regra aplicável.

Para devoluções, identificar **retorno de cliente ao estoque** ou **saída para fornecedor**. Considerar a condição de uso; tratamento de itens danificados permanece pendente.

Na proposta atual, o funcionário encaminha a ocorrência para análise do dono. O registro preserva autor, motivo e data. Enquanto pendente, o saldo não muda. Aprovação ou rejeição segue o fluxo 9.

Dados inválidos ou ausência de informações necessárias devem impedir o envio com mensagem compreensível. Se houver saldo insuficiente para uma saída no momento da confirmação, a operação não pode ser concluída.

Exemplo ilustrativo: funcionário encontra 2 unidades avariadas e envia a ocorrência para análise.

**Pendências:** confirmar quais ocorrências exigem aprovação, definir a interação de confirmação de ocorrência iniciada pelo dono e tratar devoluções danificadas. Não considerar automaticamente um retorno de cliente como estoque disponível sem avaliar sua condição.

# 10 Fluxo 7 Acompanhamento

**Quem executa:** dono e funcionário para saldo, alertas e histórico operacional; dono para todas as análises. Indicadores acessíveis ao funcionário ainda a definir.

**Ponto de entrada:** consultas de estoque, histórico e indicadores; Visão geral é o destino inicial do dono.

**Áreas:** consultas e filtros, resultados, detalhe de produto ou movimentação.

**Referências:** RF03, RF06 e RF07; RN06 e RN08; CA07 e CA10.

**Caminho principal:** abrir consulta → selecionar produto ou período conforme a consulta → aplicar filtros → visualizar resultados → abrir detalhes.

- **Saldo e alertas:** distinguir saldo zero, saldo menor ou igual ao mínimo e saldo acima do mínimo. Alertas são internos à aplicação.

- **Histórico:** mostrar quantidade, motivo, data/hora de ocorrência, data/hora de registro e responsável; permitir consulta por produto e período.

- **Indicadores:** entradas e saídas por período, produtos com maior quantidade de saídas por venda, itens que precisam de atenção, última movimentação e produtos sem movimentação no período.

Usar apenas movimentações confirmadas nos indicadores e respeitar filtros. Diferenciar vendas de perdas e uso interno. Não somar ou comparar unidades incompatíveis como equivalentes. Ausência de movimentação não comprova falta de demanda.

Sem resultados, explicar o estado vazio; falha de consulta deve ser apresentada como erro. A permissão também deve ser respeitada ao abrir um detalhe diretamente.

## 10.1 Correções

O histórico deve permitir compreender a correção, seu vínculo com o original quando aplicável, autor e motivo. O original é preservado. O caminho para solicitar ou executar a correção permanece pendente, incluindo quem pode realizá-la e como ela será confirmada. Não oferecer exclusão ou reescrita de movimentação confirmada.

# 11 Fluxo 8 Administração

**Quem executa:** somente o dono.

**Ponto de entrada:** Administração.

**Áreas:** Usuários e Configurações, com ações a detalhar.

**Referências:** RF08 e RNF01.

**Caminho principal de alto nível:** abrir Administração → escolher Usuários ou Configurações → consultar informações → realizar ação permitida → validar → salvar → receber confirmação.

O PRD prevê gerenciamento de usuários e configurações, mas não detalha criação de acesso, desativação, mudanças de perfil nem o conjunto de configurações. Esses caminhos continuam a definir. Não há editor de permissões personalizadas aprovado.

Funcionário não pode executar essas operações ou conceder permissões a si mesmo. O servidor bloqueia tentativas de acesso direto.

Para formulários que vierem a ser definidos, prever validação, cancelamento antes do envio, sucesso após confirmação e tratamento de falha. Regras específicas dependem das ações que a dupla aprovar.

# 12 Fluxo 9 Aprovações

**Quem executa:** somente o dono para decidir. O resultado deve ser consultável conforme as permissões, incluindo o acompanhamento de propostas pelo funcionário.

**Ponto de entrada:** consulta de propostas pendentes; acesso a partir da Visão geral discutido nesta conversa.

**Áreas:** listagem de propostas, detalhes, decisão e resultado/histórico.

**Referências:** RF04, RF05 e RF08; RN05–RN08 e RN10; CA08, CA09 e CA11.

**Caminho principal:** abrir propostas pendentes → selecionar proposta → consultar autor, produto, quantidade, motivo e datas → analisar → aprovar ou rejeitar → consultar resultado.

Quadro 6 – Resultados da decisão sobre propostas

| **Decisão ou situação**                        | **Resultado esperado**                                                                                             |
|------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| Aprovar e condições válidas                    | Revalidar dados e saldo → gerar uma única movimentação confirmada → atualizar saldo → registrar responsável e data |
| Rejeitar                                       | Preservar proposta e decisão, com responsável e data; saldo inalterado                                             |
| Saldo insuficiente ou informação desatualizada | Explicar impedimento; não apresentar sucesso nem alterar saldo indevidamente                                       |
| Movimentações posteriores à contagem           | Considerar essas movimentações antes da aprovação; método de conciliação pendente                                  |
| Reenvio ou decisão já processada               | Não gerar outra movimentação; permitir verificar o resultado existente                                             |
| Resposta incerta                               | Verificar resultado da decisão antes de reenviar                                                                   |
| Nenhuma proposta pendente                      | Mostrar estado vazio                                                                                               |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

Na consulta posterior, distinguir **Pendente**, **Aprovada** e **Rejeitada**. Aprovada corresponde à efetivação válida, com uma movimentação confirmada. A conclusão de uma proposta não autoriza apagar seu histórico.

O PRD não define um estado adicional para bloqueio de aprovação nem determina como reapresentar uma proposta após impedimento. Esses detalhes ficam pendentes, assim como a exigência de justificativa específica para rejeição.

# 13 Pendências para fechamento

Quadro 7 – Pendências para fechamento

| **Tema**                   | **O que falta decidir**                                                                         | **Fluxos afetados** |
|----------------------------|-------------------------------------------------------------------------------------------------|---------------------|
| Acesso                     | Identificação, autenticação, recuperação, contas iniciais e comportamento de sessão             | 1 e 8               |
| Produtos pelo funcionário  | Permitir cadastro/edição e definir tratamento do mínimo no cadastro                             | 2                   |
| Unidades e precisão        | Unidades aceitas e confirmação do limite de três casas decimais                                 | 2 a 6               |
| Inativação                 | Confirmar exigência de saldo zero e ausência de pendências                                      | 2                   |
| Ocorrências                | Quais motivos exigem aprovação e como o dono confirma uma ocorrência própria                    | 6 e 9               |
| Devoluções danificadas     | Condição do item e efeito permitido no estoque                                                  | 6                   |
| Conferência                | Conciliação com movimentos posteriores e interação quando o dono realiza a contagem             | 5 e 9               |
| Correções                  | Quem solicita/executa, sequência de confirmação e vínculo com original                          | 7                   |
| Indicadores do funcionário | Quais análises ficam disponíveis                                                                | 1 e 7               |
| Administração              | Operações sobre usuários e configurações disponíveis                                            | 8                   |
| Propostas                  | Localização da consulta do funcionário, tratamento após impedimento e justificativa de rejeição | 5, 6 e 9            |
| Interface                  | Menu final, atalhos, retornos e divisão entre páginas/painéis/diálogos                          | Todos               |
| Validação de uso           | Metas de facilidade de uso, dispositivos e navegadores de referência                            | Todos               |

Fonte: elaboração a partir do PRD v0.5 e das decisões de navegação do projeto (2026).

As pendências impedem considerar os respectivos caminhos completamente especificados. Metas de desempenho, carga e mecanismos técnicos de consistência e prevenção de duplicidade pertencem ao detalhamento do TRD, sem dispensar seus efeitos funcionais neste documento.

# 14 Revisão e continuidade

Esta versão consolida os caminhos discutidos. O próximo trabalho é revisar as pendências com Daniel e João e fechar os fluxos correspondentes antes de tratá-los como definitivos para implementação.

Na revisão, verificar que cada perfil chega às suas atividades, que recusas e falhas de rede têm caminhos compreensíveis, que propostas não alteram saldo antes da confirmação e que nenhuma tela permite contornar permissões ou reescrever histórico.

Os critérios CA01–CA13 do PRD orientam a validação das funcionalidades envolvidas. CA14, referente à restauração de backup antes do uso externo, continua obrigatório, embora não seja um caminho de navegação do usuário final.

Após o fechamento da Navegação, seguir para **UI/UX → Schema do Banco → TRD**. A identidade visual deverá usar o logo aprovado e desenvolver a direção operacional discutida; este documento não aprova um layout final.

## 14.1 Registro desta versão

- Consolidação dos oito grupos propostos e inclusão de Aprovações como nono grupo.

- Destino após login definido: dono em Visão geral e funcionário em Produtos.

- Renomeação dos grupos para Produtos e Perdas, avarias e devoluções.

- Registro dos caminhos principais e alternativas de erro, permissão e confirmação.

- Preservação das pendências do PRD e identificação de detalhes de navegação ainda abertos.

**Fontes:** PRD_NO ESTOQUE.docx v0.5; HANDOFF_NoEstoque_StockFlow.md como contexto histórico; proposta de fluxos na imagem enviada em 2 de outubro de 2026; decisões subsequentes desta conversa. O ponto de continuidade descrito no handoff é anterior a este documento: o fluxo já foi recebido e analisado.

## Referência de apresentação

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. ABNT NBR 14724:2024: informação e documentação — trabalhos acadêmicos — apresentação. Rio de Janeiro: ABNT, 2024.
