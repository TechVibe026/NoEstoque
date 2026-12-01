---
subtitle: Versão 0.1 \| Proposta para revisão \| 3 de outubro de 2026
title: Fluxos do aplicativo NoEstoque
---

Este documento descreve os caminhos do dono e dos funcionários no NoEstoque, incluindo acesso, operações de estoque, acompanhamento, administração e personalização. Serve de base para os diagramas de navegação e para o desenho das telas da versão web e PWA.

# 1 Visão geral

O NoEstoque será acessado pelo navegador ou instalado como PWA. As operações da primeira versão exigem conexão com a internet.

## Caminho principal

Entrar → acessar produtos → registrar entrada ou saída → confirmar operação → consultar saldo e histórico.

## Perfis

- Dono: acesso completo às operações, configurações, equipe e aprovações.

- Funcionário: consulta e operação cotidiana, conforme permissões. Perdas, devoluções e ajustes de contagem seguem para aprovação do dono.

O acesso completo do dono continua sujeito às regras de integridade: não permitir saldo negativo nem apagar movimentações confirmadas.

# 2 Acesso ao sistema

Abrir NoEstoque → informar credenciais → validar acesso → identificar perfil → abrir página inicial.

## Destino proposto

- Dono: painel com indicadores, alertas e aprovações pendentes.

- Funcionário: lista de produtos com atalhos para entrada e saída.

## Caminhos alternativos

- Credenciais inválidas: apresentar mensagem e permitir nova tentativa.

- Esqueceu a senha: solicitar recuperação → definir nova senha → voltar ao acesso.

- Sessão expirada: solicitar novo acesso antes de concluir uma operação.

O cadastro inicial da empresa e a forma de convite dos funcionários ainda precisam ser detalhados.

# 3 Personalização do negócio

Dono → Configurações → Personalização do negócio → editar aparência → visualizar prévia → salvar.

## Opções

- Escolher uma paleta predefinida: original do NoEstoque, esmeralda, laranja, coral ou violeta.

- Enviar, enquadrar, substituir ou remover o logo da empresa.

- Definir o nome do negócio exibido no sistema.

- Restaurar a aparência padrão.

## Regras e alternativas

- As combinações de cores devem preservar a legibilidade.

- A prévia não altera a aparência dos demais usuários.

- Ao salvar, a configuração passa a valer para todos os usuários da empresa, na web e na PWA.

- Cancelar descarta alterações ainda não salvas.

- Imagem inválida ou falha ao salvar: explicar o problema e permitir correção.

- Na configuração inicial, o dono pode escolher “Fazer depois”.

A personalização abrange a interface interna. A alteração do ícone instalado da PWA fica fora deste fluxo inicial.

# 4 Produtos

Produtos → pesquisar ou filtrar → selecionar produto → consultar detalhes, saldo e histórico.

## Cadastro

Novo produto → preencher nome, SKU, unidade e demais campos obrigatórios → validar → salvar → abrir detalhes do produto.

O produto começa com saldo zero. Uma quantidade inicial deve ser registrada como entrada.

## Edição

Detalhes → editar informações permitidas → validar → salvar.

## Inativação

Dono → detalhes → inativar → verificar condições → confirmar.

## Exceções e restrições

- SKU já utilizado na empresa: solicitar outro código.

- Campo obrigatório ausente: indicar o campo.

- Produto com movimentações: impedir alteração da unidade.

- Produto com saldo ou solicitações pendentes: impedir inativação, conforme regra proposta.

- Saldo não pode ser editado diretamente no cadastro.

A permissão do funcionário para cadastrar e editar produtos permanece pendente de definição.

# 5 Entrada no estoque

Selecionar produto ativo → Registrar entrada → informar quantidade e motivo → revisar → confirmar → registrar movimentação → atualizar saldo e histórico → apresentar comprovante da operação.

## Exceções

- Quantidade inválida: solicitar correção.

- Produto inativo: impedir operação.

- Falha de conexão: verificar se houve registro antes de permitir nova tentativa.

Uma tentativa repetida da mesma operação não pode gerar duas entradas.

# 6 Saída do estoque

Selecionar produto ativo → Registrar saída → informar quantidade e motivo → revisar → confirmar → verificar saldo disponível → registrar movimentação → atualizar saldo e histórico.

## Decisão de saldo

- Saldo suficiente: concluir.

- Saldo insuficiente: informar quantidade disponível e permitir corrigir ou cancelar.

A verificação ocorre na confirmação, considerando outras movimentações realizadas no mesmo período.

Saídas por venda, consumo interno e outras finalidades devem permanecer diferenciadas no histórico e nos indicadores.

# 7 Conferência de estoque

Abrir conferência → selecionar produto → consultar saldo registrado → informar quantidade contada → comparar.

## Sem diferença

Registrar conferência → informar que o saldo está correto.

## Com diferença

Exibir divergência → informar justificativa → enviar solicitação de ajuste.

## Aprovação

Dono → Aprovações → abrir solicitação → consultar contagem, justificativa e histórico → aprovar ou rejeitar.

- Aprovar: verificar movimentações posteriores à contagem → validar ajuste → registrar movimentação vinculada à solicitação.

- Rejeitar: registrar motivo → encerrar sem alterar saldo.

- Havendo movimentações que comprometam a comparação: solicitar revisão antes de concluir.

A regra exata para conciliar uma contagem com movimentações posteriores será detalhada antes da implementação.

# 8 Perdas e devoluções

Selecionar produto → Registrar ocorrência → escolher tipo → informar quantidade e justificativa → revisar → enviar.

Funcionário: a ocorrência fica pendente para o dono. Dono: pode registrar diretamente ou analisar uma solicitação pendente.

## Tratamento por tipo

- Perda ou avaria: saída de estoque após aprovação.

- Devolução de cliente: entrada, quando o item puder retornar ao estoque disponível.

- Devolução ao fornecedor: saída de estoque.

## Resultado da análise

Aprovar → validar condições atuais → registrar movimentação → atualizar saldo e histórico.

Rejeitar → registrar motivo → manter saldo.

O tratamento de produtos devolvidos sem condição de uso permanece pendente de definição.

# 9 Acompanhamento

Abrir painel ou estoque → escolher período e filtros → consultar resultados → selecionar indicador → abrir produtos ou movimentações correspondentes.

## Primeira versão

- Saldo por produto.

- Produtos sem estoque ou abaixo do mínimo.

- Entradas e saídas no período.

- Produtos com maior saída por venda.

- Histórico de movimentações.

- Solicitações pendentes, conforme perfil.

As análises descritivas entram na primeira versão. As análises diagnósticas, preditivas e prescritivas serão detalhadas em uma evolução do produto.

O acesso dos funcionários aos indicadores gerenciais ainda precisa ser definido.

# 10 Administração da equipe

Dono → Configurações → Equipe → consultar usuários → adicionar usuário ou selecionar existente → definir acesso → salvar.

## Ações previstas

- Cadastrar ou convidar funcionário, conforme mecanismo a definir.

- Consultar permissões.

- Desativar acesso.

- Consultar autoria das operações.

Desativar um usuário preserva seu histórico. Funcionários não podem conceder permissões nem acessar configurações exclusivas do dono.

# 11 Comportamentos comuns

Todos os fluxos devem contemplar os seguintes estados e alternativas.

- Carregamento: indicar que a operação está em andamento.

- Lista vazia: explicar a ausência de registros e apresentar a ação possível.

- Erro de preenchimento: apontar o campo e orientar a correção.

- Cancelamento: sair sem registrar a operação.

- Sucesso: confirmar somente após o registro efetivo.

- Falha de conexão: preservar o preenchimento quando possível e verificar operações com resultado incerto.

- Acesso negado: explicar a restrição e oferecer retorno a uma área permitida.

Movimentações confirmadas não são apagadas ou sobrescritas. Correções devem gerar registros rastreáveis vinculados à operação original.

# 12 Próxima etapa de detalhamento

Transformar estes caminhos em um mapa geral e diagramas separados, usando início e fim para delimitar cada tarefa, retângulos para telas e ações, losangos para decisões e setas identificadas para cada alternativa.

Antes de fechar os diagramas, resolver as permissões ainda pendentes, o ingresso de usuários, a conciliação de contagens e o tratamento de devoluções danificadas.

A personalização do negócio também deve ser incorporada ao PRD para manter os documentos alinhados.

## Referência metodológica

SA E FARIAS, Gabriel. Fluxo de usuário (User Flow): O que é? Como fazer? 7bits, Medium, 25 jul. 2018.

https://medium.com/7bits/fluxo-de-usuário-user-flow-o-que-é-como-fazer-79d965872534
