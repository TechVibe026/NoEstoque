import { describe, expect, it } from 'vitest';

import { Produto } from './produto.models';

import {
  DadosConferencia,
  DadosOcorrencia,
} from './conferencia.models';

import {
  validarQuantidadeContada,
  calcularDivergencia,
  classificarConferencia,
  validarConferencia,
  criarPreviaConferencia,
  validarOcorrencia,
  criarPreviaOcorrencia,
} from './conferencia.utils';

const produto: Produto = {
  nome: 'Arroz 5kg',
  sku: 'ARR-001',
  estoque: 12,
  estoqueMinimo: 5,
  categoria: 'Alimentos',
  unidade: 'UN',
  ativo: true,
};

const conferencia: DadosConferencia = {
  produtoSku: 'ARR-001',
  quantidadeContada: '12',
  justificativa: '',
  dataOcorrencia: '2026-12-09T00:00',
};

const ocorrencia: DadosOcorrencia = {
  produtoSku: 'ARR-001',
  tipo: 'perda',
  quantidade: '2',
  justificativa: 'Produto perdido durante armazenamento.',
  dataOcorrencia: '2026-12-09T00:00',
};

describe('Quantidade contada', () => {
  it('deve aceitar quantidade zero', () => {
    expect(validarQuantidadeContada('0', 'UN'))
      .toBeNull();
  });

  it('deve aceitar quantidade inteira positiva', () => {
    expect(validarQuantidadeContada('12', 'UN'))
      .toBeNull();
  });

  it('deve rejeitar quantidade vazia', () => {
    expect(validarQuantidadeContada('', 'UN'))
      .not.toBeNull();
  });

  it('deve rejeitar quantidade negativa', () => {
    expect(validarQuantidadeContada('-2', 'UN'))
      .not.toBeNull();
  });

  it('deve rejeitar texto inválido', () => {
    expect(validarQuantidadeContada('abc', 'UN'))
      .not.toBeNull();
  });

  it('deve rejeitar fração em unidade inteira', () => {
    expect(validarQuantidadeContada('1,5', 'UN'))
      .not.toBeNull();
  });

  it('deve aceitar contagem fracionária em kg', () => {
    expect(validarQuantidadeContada('0,250', 'KG'))
      .toBeNull();
  });

  it('deve aceitar zero em unidade fracionável', () => {
    expect(validarQuantidadeContada('0,000', 'KG'))
      .toBeNull();
  });

  it('deve rejeitar precisão decimal excedente', () => {
    expect(validarQuantidadeContada('0,1234', 'KG'))
      .not.toBeNull();
  });

  it('deve rejeitar precisão excedente mesmo com valor zero', () => {
    expect(validarQuantidadeContada('0,0000', 'KG'))
      .not.toBeNull();
  });

  it('deve rejeitar unidade desconhecida', () => {
    expect(validarQuantidadeContada('0', 'XYZ'))
      .not.toBeNull();
  });
});

describe('Divergências de estoque', () => {
  it('deve calcular divergência igual a zero', () => {
    expect(calcularDivergencia(12, 12)).toBe(0);
  });

  it('deve calcular sobra de estoque', () => {
    expect(calcularDivergencia(12, 15)).toBe(3);
  });

  it('deve calcular falta de estoque', () => {
    expect(calcularDivergencia(12, 8)).toBe(-4);
  });

  it('deve calcular falta total do estoque', () => {
    expect(calcularDivergencia(12, 0)).toBe(-12);
  });

  it('deve calcular divergência fracionária', () => {
    expect(calcularDivergencia(1.5, 1.25)).toBe(-0.25);
  });

  it('deve classificar contagem sem divergência', () => {
    expect(classificarConferencia(0))
      .toBe('sem_divergencia');
  });

  it('deve classificar divergência positiva como sobra', () => {
    expect(classificarConferencia(3))
      .toBe('sobra');
  });

  it('deve classificar divergência negativa como falta', () => {
    expect(classificarConferencia(-4))
      .toBe('falta');
  });
});

describe('Conferência de estoque', () => {
  it('deve aceitar conferência sem divergência e sem justificativa', () => {
    expect(validarConferencia(conferencia, produto))
      .toBeNull();
  });

  it('deve exigir justificativa quando houver divergência', () => {
    expect(
      validarConferencia(
        {
          ...conferencia,
          quantidadeContada: '10',
        },
        produto,
      ),
    ).toContain('justificativa');
  });

  it('deve rejeitar justificativa composta apenas por espaços', () => {
    expect(
      validarConferencia(
        {
          ...conferencia,
          quantidadeContada: '10',
          justificativa: '   ',
        },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve aceitar divergência justificada', () => {
    expect(
      validarConferencia(
        {
          ...conferencia,
          quantidadeContada: '10',
          justificativa: 'Diferença identificada na contagem.',
        },
        produto,
      ),
    ).toBeNull();
  });

  it('deve rejeitar produto inexistente', () => {
    expect(
      validarConferencia(conferencia, undefined),
    ).not.toBeNull();
  });

  it('deve rejeitar produto com SKU diferente', () => {
    expect(
      validarConferencia(
        {
          ...conferencia,
          produtoSku: 'OUTRO-001',
        },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar produto inativo', () => {
    expect(
      validarConferencia(
        conferencia,
        {
          ...produto,
          ativo: false,
        },
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar saldo de referência inválido', () => {
    expect(
      validarConferencia(
        conferencia,
        {
          ...produto,
          estoque: NaN,
        },
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar data de ocorrência inválida', () => {
    expect(
      validarConferencia(
        {
          ...conferencia,
          dataOcorrencia: '',
        },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve criar prévia sem divergência', () => {
    const previa = criarPreviaConferencia(
      conferencia,
      produto,
    );

    expect(previa.saldoReferencia).toBe(12);
    expect(previa.quantidadeContada).toBe(12);
    expect(previa.divergencia).toBe(0);
    expect(previa.situacao).toBe('sem_divergencia');
  });

  it('deve criar prévia de sobra', () => {
    const previa = criarPreviaConferencia(
      {
        ...conferencia,
        quantidadeContada: '15',
        justificativa: 'Sobra identificada.',
      },
      produto,
    );

    expect(previa.divergencia).toBe(3);
    expect(previa.situacao).toBe('sobra');
  });

  it('deve criar prévia de falta', () => {
    const previa = criarPreviaConferencia(
      {
        ...conferencia,
        quantidadeContada: '8',
        justificativa: 'Falta identificada.',
      },
      produto,
    );

    expect(previa.divergencia).toBe(-4);
    expect(previa.situacao).toBe('falta');
  });

  it('deve permitir contagem física igual a zero', () => {
    const previa = criarPreviaConferencia(
      {
        ...conferencia,
        quantidadeContada: '0',
        justificativa: 'Nenhuma unidade localizada.',
      },
      produto,
    );

    expect(previa.quantidadeContada).toBe(0);
    expect(previa.divergencia).toBe(-12);
  });

  it('não deve alterar o saldo ao calcular a conferência', () => {
    const original = { ...produto };

    criarPreviaConferencia(
      {
        ...conferencia,
        quantidadeContada: '8',
        justificativa: 'Falta identificada.',
      },
      produto,
    );

    expect(produto).toEqual(original);
  });

  it('deve impedir criação de prévia inválida', () => {
    expect(() =>
      criarPreviaConferencia(
        {
          ...conferencia,
          quantidadeContada: '-1',
        },
        produto,
      ),
    ).toThrow();
  });
});

describe('Ocorrências de estoque', () => {
  it('deve aceitar perda válida', () => {
    expect(validarOcorrencia(ocorrencia, produto))
      .toBeNull();
  });

  it('deve aceitar avaria válida', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          tipo: 'avaria',
        },
        produto,
      ),
    ).toBeNull();
  });

  it('deve rejeitar ocorrência com quantidade zero', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          quantidade: '0',
        },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar quantidade superior ao saldo', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          quantidade: '13',
        },
        produto,
      ),
    ).toContain('ultrapassa');
  });

  it('deve aceitar quantidade igual ao saldo', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          quantidade: '12',
        },
        produto,
      ),
    ).toBeNull();
  });

  it('deve rejeitar ocorrência sem justificativa', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          justificativa: '',
        },
        produto,
      ),
    ).toContain('justificativa');
  });

  it('deve rejeitar ocorrência com produto inativo', () => {
    expect(
      validarOcorrencia(
        ocorrencia,
        {
          ...produto,
          ativo: false,
        },
      ),
    ).not.toBeNull();
  });

  it('deve rejeitar ocorrência com data inválida', () => {
    expect(
      validarOcorrencia(
        {
          ...ocorrencia,
          dataOcorrencia: '',
        },
        produto,
      ),
    ).not.toBeNull();
  });

  it('deve preparar a prévia da ocorrência', () => {
    const previa = criarPreviaOcorrencia(
      ocorrencia,
      produto,
    );

    expect(previa.produtoNome).toBe('Arroz 5kg');
    expect(previa.quantidade).toBe(2);
    expect(previa.unidade).toBe('UN');
    expect(previa.saldoReferencia).toBe(12);
  });

  it('não deve reduzir o estoque ao preparar uma ocorrência', () => {
    const original = { ...produto };

    criarPreviaOcorrencia(ocorrencia, produto);

    expect(produto).toEqual(original);
  });

  it('deve impedir criação de ocorrência inválida', () => {
    expect(() =>
      criarPreviaOcorrencia(
        {
          ...ocorrencia,
          quantidade: '13',
        },
        produto,
      ),
    ).toThrow();
  });
});