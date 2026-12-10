import { Perfil } from '../auth/auth.models';

export type PerfilConvidavel = Exclude<Perfil, 'dono'>;

export interface Membro {
  readonly id: string;
  readonly nome: string;
  readonly email: string;
  readonly perfil: Perfil;
  readonly ativo: boolean;
}

export interface DadosConvite {
  readonly email: string;
  readonly perfil: PerfilConvidavel;
}

export interface ResponsavelEquipe {
  readonly id: string;
  readonly perfil: Perfil;
}