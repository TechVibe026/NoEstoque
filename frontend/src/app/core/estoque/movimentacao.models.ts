export type TipoMovimentacao = 'entrada' | 'saida';

export type MotivoMovimentacao =
  | 'recebimento'
  | 'venda'
  | 'uso_interno';

export interface DadosMovimentacao {
  readonly tipo: TipoMovimentacao;
  readonly produtoSku: string;
  readonly quantidade: string;
  readonly motivo: MotivoMovimentacao;
  readonly dataOcorrencia: string;
}

export interface PreviaMovimentacao {
  readonly dados: DadosMovimentacao;
  readonly produtoNome: string;
  readonly unidade: string;
  readonly saldoAtual: number;
  readonly saldoPrevisto: number;
}