import { Perfil } from '../auth/auth.models';

import {
  DadosDecisao,
  EstadoAprovacao,
  SolicitacaoAprovacao,
} from './aprovacao.models';

export type FiltroAprovacao =
  | 'todas'
  | EstadoAprovacao;

export function podeDecidirAprovacao(
  perfil: Perfil | null,
): boolean {
  return perfil === 'dono' || perfil === 'gerente';
}

export function podeDecidirSolicitacao(
  solicitacao: SolicitacaoAprovacao,
  perfil: Perfil | null,
): boolean {
  return (
    solicitacao.estado === 'pendente' &&
    podeDecidirAprovacao(perfil)
  );
}

export function nomeEstadoAprovacao(
  estado: EstadoAprovacao,
): string {
  switch (estado) {
    case 'pendente':
      return 'Pendente';

    case 'aprovada':
      return 'Aprovada';

    case 'rejeitada':
      return 'Rejeitada';
  }
}

export function nomeTipoSolicitacao(
  solicitacao: SolicitacaoAprovacao,
): string {
  const conteudo = solicitacao.conteudo;

  if (conteudo.tipo === 'ajuste_contagem') {
    return 'Ajuste de contagem';
  }

  return conteudo.ocorrencia.dados.tipo === 'perda'
    ? 'Perda de estoque'
    : 'Avaria';
}

export function nomeProdutoSolicitacao(
  solicitacao: SolicitacaoAprovacao,
): string {
  const conteudo = solicitacao.conteudo;

  return conteudo.tipo === 'ajuste_contagem'
    ? conteudo.conferencia.produtoNome
    : conteudo.ocorrencia.produtoNome;
}

export function skuProdutoSolicitacao(
  solicitacao: SolicitacaoAprovacao,
): string {
  const conteudo = solicitacao.conteudo;

  return conteudo.tipo === 'ajuste_contagem'
    ? conteudo.conferencia.dados.produtoSku
    : conteudo.ocorrencia.dados.produtoSku;
}

export function filtrarSolicitacoes(
  solicitacoes: readonly SolicitacaoAprovacao[],
  filtro: FiltroAprovacao,
  termoBusca: string = '',
): SolicitacaoAprovacao[] {
  const busca = termoBusca.trim().toLowerCase();

  return solicitacoes
    .filter((solicitacao) => {
      const estadoCompativel =
        filtro === 'todas' ||
        solicitacao.estado === filtro;

      const textoPesquisa = [
        solicitacao.id,
        nomeProdutoSolicitacao(solicitacao),
        skuProdutoSolicitacao(solicitacao),
        nomeTipoSolicitacao(solicitacao),
        solicitacao.autor.nome,
      ]
        .join(' ')
        .toLowerCase();

      return (
        estadoCompativel &&
        textoPesquisa.includes(busca)
      );
    })
    .sort(
      (a, b) =>
        Date.parse(b.dataRegistro) -
        Date.parse(a.dataRegistro),
    );
}

export function foiAutoaprovada(
  solicitacao: SolicitacaoAprovacao,
): boolean {
  return (
    solicitacao.estado === 'aprovada' &&
    solicitacao.autor.id ===
      solicitacao.decisao.responsavel.id
  );
}

export function validarDecisao(
  dados: DadosDecisao,
  solicitacao: SolicitacaoAprovacao | undefined,
  perfil: Perfil | null,
): string | null {
  if (
    !solicitacao ||
    solicitacao.id !== dados.solicitacaoId
  ) {
    return 'Selecione uma solicitação válida.';
  }

  if (!podeDecidirAprovacao(perfil)) {
    return 'Seu perfil não possui permissão para decidir solicitações.';
  }

  if (solicitacao.estado !== 'pendente') {
    return 'Esta solicitação já possui uma decisão.';
  }

  if (
    dados.acao !== 'aprovar' &&
    dados.acao !== 'rejeitar'
  ) {
    return 'Selecione uma ação válida.';
  }

  if (
    dados.acao === 'rejeitar' &&
    !dados.justificativa.trim()
  ) {
    return 'Informe o motivo da rejeição.';
  }

  return null;
}