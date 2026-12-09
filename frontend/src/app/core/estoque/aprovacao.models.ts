import { Perfil } from '../auth/auth.models';

import {
  PreviaConferencia,
  PreviaOcorrencia,
} from './conferencia.models';

export type EstadoAprovacao =
  | 'pendente'
  | 'aprovada'
  | 'rejeitada';

export type AcaoAprovacao =
  | 'aprovar'
  | 'rejeitar';

export interface ResponsavelAprovacao {
  readonly id: string;
  readonly nome: string;
  readonly perfil: Perfil;
}

export type ConteudoSolicitacao =
  | {
      readonly tipo: 'ajuste_contagem';
      readonly conferencia: PreviaConferencia;
    }
  | {
      readonly tipo: 'ocorrencia';
      readonly ocorrencia: PreviaOcorrencia;
    };

export interface SolicitacaoBase {
  readonly id: string;
  readonly conteudo: ConteudoSolicitacao;
  readonly autor: ResponsavelAprovacao;
  readonly dataRegistro: string;
}

export interface RegistroDecisao {
  readonly responsavel: ResponsavelAprovacao;
  readonly dataDecisao: string;
  readonly justificativa: string;
}

export type SolicitacaoAprovacao =
  | (
      SolicitacaoBase & {
        readonly estado: 'pendente';
        readonly decisao: null;
      }
    )
  | (
      SolicitacaoBase & {
        readonly estado: 'aprovada';
        readonly decisao: RegistroDecisao;
        readonly movimentacaoId: string;
      }
    )
  | (
      SolicitacaoBase & {
        readonly estado: 'rejeitada';
        readonly decisao: RegistroDecisao;
      }
    );

export interface DadosDecisao {
  readonly solicitacaoId: string;
  readonly acao: AcaoAprovacao;
  readonly justificativa: string;
}