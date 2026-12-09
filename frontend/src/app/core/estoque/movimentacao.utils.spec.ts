import { describe, expect, it } from 'vitest';

import { Produto } from './produto.models';
import { DadosMovimentacao } from './movimentacao.models';

import {
  buscarProdutosAtivos,
  converterQuantidade,
  criarPreviaMovimentacao,
  motivosPermitidos,
  validarMovimentacao,
  validarQuantidade,
} from './movimentacao.utils';

const produto: Produto = {
  nome: 'Arroz 5kg',
  sku: 'ARR-001',
  estoque: 10,
  estoqueMinimo: 5,
  categoria: 'Alimentos',
  unidade: 'UN',
  ativo: true,
};

const dados: DadosMovimentacao = {
  tipo: 'saida',
  produtoSku: 'ARR-001',
  quantidade: '3',
  motivo: 'venda',
  dataOcorrencia: '2026-12-08T20:00',
};

describe('Movimentações de estoque', () => {
  it('deve apresentar os motivos de entrada', () => {
    expect(motivosPermitidos('entrada')).toEqual([
      'recebimento',
    ]);
  });

  it('deve apresentar os motivos de saída', () => {
    expect(motivosPermitidos('saida')).toEqual([
      'venda',
      'uso_interno',
    ]);
  });

  it('deve buscar produtos ativos pelo nome', () => {
    expect(buscarProdutosAtivos([produto], 'arroz'))
      .toEqual([produto]);
  });

  it('deve buscar produtos ativos pelo SKU', () => {
    expect(buscarProdutosAtivos([produto], 'arr-001'))
      .toEqual([produto]);
  });

  it('deve excluir produtos inativos da busca', () => {
    expect(
      buscarProdutosAtivos(
        [{ ...produto, ativo: false }],
        '',
      ),
    ).toEqual([]);
  });

  it('deve converter quantidade com vírgula decimal', () => {
    expect(converterQuantidade('0,250')).toBe(0.25);
  });

  it('deve converter quantidade com ponto decimal', () => {
    expect(converterQuantidade('0.250')).toBe(0.25);
  });

  it('deve rejeitar valores não numéricos', () => {
    expect(converterQuantidade('abc')).toBeNaN();
  });

  it('deve aceitar quantidade inteira positiva', () => {
    expect(validarQuantidade('3', 'UN')).toBeNull();
  });

  it('deve rejeitar quantidade zero', () => {
    expect(validarQuantidade('0', 'UN')).not.toBeNull();
  });

  it('deve rejeitar quantidade negativa', () => {
    expect(validarQuantidade('-3', 'UN')).not.toBeNull();
  });

  it('deve rejeitar frações em unidades inteiras', () => {
    expect(validarQuantidade('1,5', 'UN')).not.toBeNull();
  });

  it('deve aceitar quantidade fracionária em kg', () => {
    expect(validarQuantidade('0,250', 'KG')).toBeNull();
  });

  it('deve rejeitar precisão decimal excedente', () => {
    expect(validarQuantidade('0,1234', 'KG'))
      .not.toBeNull();
  });

  it('deve rejeitar unidade desconhecida', () => {
    expect(validarQuantidade('3', 'XYZ')).not.toBeNull();
  });

  it('deve aceitar movimentação válida', () => {
    expect(validarMovimentacao(dados, produto))
      .toBeNull();
  });

  it('deve rejeitar produto inexistente', () => {
    expect(validarMovimentacao(dados, undefined))
      .not.toBeNull();
  });

  it('deve rejeitar produto inativo', () => {
    expect(
      validarMovimentacao(dados, {
        ...produto,
        ativo: false,
      }),
    ).not.toBeNull();
  });

  it('deve rejeitar saída superior ao saldo', () => {
    const erro = validarMovimentacao(
      { ...dados, quantidade: '11' },
      produto,
    );

    expect(erro).toContain('Saldo insuficiente');
  });

  it('deve aceitar saída igual ao saldo', () => {
    expect(
      validarMovimentacao(
        { ...dados, quantidade: '10' },
        produto,
      ),
    ).toBeNull();
  });

  it('deve aceitar entrada em produto com saldo zero', () => {
    expect(
      validarMovimentacao(
        {
          ...dados,
          tipo: 'entrada',
          motivo: 'recebimento',
        },
        { ...produto, estoque: 0 },
      ),
    ).toBeNull();
  });

  it('deve rejeitar motivo incompatível com o tipo', () => {
    expect(
      validarMovimentacao(
        { ...dados, motivo: 'recebimento' },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar data de ocorrência inválida', () => {
    expect(
      validarMovimentacao(
        { ...dados, dataOcorrencia: '' },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve calcular a prévia de entrada', () => {
    const previa = criarPreviaMovimentacao(
      {
        ...dados,
        tipo: 'entrada',
        motivo: 'recebimento',
      },
      produto,
    );

    expect(previa.saldoAtual).toBe(10);
    expect(previa.saldoPrevisto).toBe(13);
  });

  it('deve calcular a prévia de saída', () => {
    const previa = criarPreviaMovimentacao(
      dados,
      produto,
    );

    expect(previa.saldoAtual).toBe(10);
    expect(previa.saldoPrevisto).toBe(7);
  });

  it('não deve alterar o estoque ao calcular a prévia', () => {
    const produtoOriginal = { ...produto };

    criarPreviaMovimentacao(dados, produto);

    expect(produto).toEqual(produtoOriginal);
  });

  it('deve impedir prévia de movimentação inválida', () => {
    expect(() =>
      criarPreviaMovimentacao(
        { ...dados, quantidade: '11' },
        produto,
      ),
    ).toThrow('Saldo insuficiente');
  });

  it('deve calcular prévia com quantidade fracionária', () => {
    const previa = criarPreviaMovimentacao(
      {
        ...dados,
        quantidade: '0,250',
      },
      {
        ...produto,
        unidade: 'KG',
      },
    );

    expect(previa.saldoPrevisto).toBe(9.75);
  });
});