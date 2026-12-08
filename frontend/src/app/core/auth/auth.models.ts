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
  readonly perfil: Perfil;
  readonly expiraEm: number;
}
