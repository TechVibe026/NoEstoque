import {
  ITENS_NAVEGACAO,
  obterMenu,
} from './navigation';

describe('Menu por perfil', () => {
  it('exibe todas as areas para o dono', () => {
    expect(obterMenu('dono')).toEqual(ITENS_NAVEGACAO);
  });

  it('exibe somente as areas permitidas ao gerente', () => {
    expect(
      obterMenu('gerente').map((item) => item.area),
    ).toEqual([
      'produtos',
      'movimentacoes',
      'conferencia',
      'aprovacoes',
      'equipe',
    ]);
  });

  it('exibe somente as areas permitidas ao funcionario', () => {
    expect(
      obterMenu('funcionario').map((item) => item.area),
    ).toEqual([
      'produtos',
      'movimentacoes',
      'conferencia',
    ]);
  });

  it('nao exibe areas protegidas sem perfil', () => {
    expect(obterMenu(null)).toEqual([]);
  });

  it('nao possui rotas duplicadas', () => {
    const rotas = ITENS_NAVEGACAO.map(
      (item) => item.rota,
    );

    expect(new Set(rotas).size).toBe(rotas.length);
  });
});