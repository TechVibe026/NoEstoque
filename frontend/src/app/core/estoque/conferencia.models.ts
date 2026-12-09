export type SituacaoConferencia =
  | 'sem_divergencia'
  | 'sobra'
  | 'falta';

export interface DadosConferencia {
  readonly produtoSku: string;
  readonly quantidadeContada: string;
  readonly justificativa: string;
  readonly dataOcorrencia: string;
}

export interface PreviaConferencia {
  readonly dados: DadosConferencia;
  readonly produtoNome: string;
  readonly unidade: string;
  readonly saldoReferencia: number;
  readonly quantidadeContada: number;
  readonly divergencia: number;
  readonly situacao: SituacaoConferencia;
}

export type TipoOcorrencia = 'perda' | 'avaria';

export interface DadosOcorrencia {
  readonly produtoSku: string;
  readonly tipo: TipoOcorrencia;
  readonly quantidade: string;
  readonly justificativa: string;
  readonly dataOcorrencia: string;
}

export interface PreviaOcorrencia {
  readonly dados: DadosOcorrencia;
  readonly produtoNome: string;
  readonly unidade: string;
  readonly saldoReferencia: number;
  readonly quantidade: number;
}