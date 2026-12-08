import { Area, Perfil } from './auth.models';

const permissoes: Record<Perfil, readonly Area[]> = {
  dono: [
    'dashboard',
    'produtos',
    'movimentacoes',
    'conferencia',
    'aprovacoes',
    'equipe',
    'personalizacao',
  ],
  gerente: [
    'produtos',
    'movimentacoes',
    'conferencia',
    'aprovacoes',
    'equipe',
  ],
  funcionario: [
    'produtos',
    'movimentacoes',
    'conferencia',
  ],
};

export function podeAcessar(
  perfil: Perfil,
  area: Area,
): boolean {
  return permissoes[perfil]?.includes(area) ?? false;
}

export function destinoInicial(perfil: Perfil): Area {
  return perfil === 'dono' ? 'dashboard' : 'produtos';
}
