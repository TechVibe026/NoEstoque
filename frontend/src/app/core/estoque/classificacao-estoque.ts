export type SituacaoEstoque =
  | 'adequado'
  | 'baixo'
  | 'zerado'
  | 'inativo';

export interface EstoqueClassificavel {
  readonly estoque: number;
  readonly estoqueMinimo: number;
  readonly ativo: boolean;
}

export function classificarEstoque(
  produto: EstoqueClassificavel,
): SituacaoEstoque {
  if (!produto.ativo) {
    return 'inativo';
  }

  if (produto.estoque === 0) {
    return 'zerado';
  }

  if (produto.estoque <= produto.estoqueMinimo) {
    return 'baixo';
  }

  return 'adequado';
}