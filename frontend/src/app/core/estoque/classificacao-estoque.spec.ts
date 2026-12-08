import { classificarEstoque } from './classificacao-estoque';

describe('classificarEstoque', () => {
  it('deve classificar saldo acima do minimo como adequado', () => {
    expect(
      classificarEstoque({
        estoque: 10,
        estoqueMinimo: 5,
        ativo: true,
      }),
    ).toBe('adequado');
  });

  it('deve classificar saldo igual ao minimo como baixo', () => {
    expect(
      classificarEstoque({
        estoque: 5,
        estoqueMinimo: 5,
        ativo: true,
      }),
    ).toBe('baixo');
  });

  it('deve classificar saldo positivo abaixo do minimo como baixo', () => {
    expect(
      classificarEstoque({
        estoque: 2,
        estoqueMinimo: 5,
        ativo: true,
      }),
    ).toBe('baixo');
  });

  it('deve classificar saldo zero como zerado', () => {
    expect(
      classificarEstoque({
        estoque: 0,
        estoqueMinimo: 5,
        ativo: true,
      }),
    ).toBe('zerado');
  });

  it('deve classificar saldo e minimo iguais a zero como zerado', () => {
    expect(
      classificarEstoque({
        estoque: 0,
        estoqueMinimo: 0,
        ativo: true,
      }),
    ).toBe('zerado');
  });

  it('deve classificar saldo positivo com minimo zero como adequado', () => {
    expect(
      classificarEstoque({
        estoque: 1,
        estoqueMinimo: 0,
        ativo: true,
      }),
    ).toBe('adequado');
  });

  it('deve priorizar a situacao inativa sobre o saldo', () => {
    expect(
      classificarEstoque({
        estoque: 0,
        estoqueMinimo: 5,
        ativo: false,
      }),
    ).toBe('inativo');
  });

  it('deve classificar saldo fracionario igual ao minimo como baixo', () => {
    expect(
      classificarEstoque({
        estoque: 0.25,
        estoqueMinimo: 0.25,
        ativo: true,
      }),
    ).toBe('baixo');
  });
});