import { Area, Perfil } from '../auth/auth.models';
import { podeAcessar } from '../auth/permissions';

export interface ItemNavegacao {
  readonly area: Area;
  readonly titulo: string;
  readonly rota: string;
}

export const ITENS_NAVEGACAO: readonly ItemNavegacao[] = [
  {
    area: 'dashboard',
    titulo: 'Visão geral',
    rota: '/dashboard',
  },
  {
    area: 'produtos',
    titulo: 'Produtos',
    rota: '/produtos',
  },
  {
    area: 'movimentacoes',
    titulo: 'Movimentações',
    rota: '/movimentacoes',
  },
  {
    area: 'conferencia',
    titulo: 'Conferência',
    rota: '/conferencia',
  },
  {
    area: 'aprovacoes',
    titulo: 'Aprovações',
    rota: '/aprovacoes',
  },
  {
    area: 'equipe',
    titulo: 'Equipe',
    rota: '/equipe',
  },
  {
    area: 'personalizacao',
    titulo: 'Personalização',
    rota: '/personalizacao',
  },
];

export function obterMenu(
  perfil: Perfil | null,
): readonly ItemNavegacao[] {
  if (!perfil) {
    return [];
  }

  return ITENS_NAVEGACAO.filter(
    (item) => podeAcessar(perfil, item.area),
  );
}