export type Perfil = 'dono' | 'gerente' | 'funcionario';

export type Area =
  | 'dashboard'
  | 'produtos'
  | 'movimentacoes'
  | 'conferencia'
  | 'aprovacoes'
  | 'equipe'
  | 'personalizacao';

export interface Sessao {
  readonly usuarioId: string;
  readonly empresaId: string;
  readonly membroId: string;
  readonly perfil: Perfil;
  readonly expiraEm: number;
}
