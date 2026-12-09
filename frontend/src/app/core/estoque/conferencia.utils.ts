import { Produto } from './produto.models';

import {
  DadosConferencia,
  DadosOcorrencia,
  PreviaConferencia,
  PreviaOcorrencia,
  SituacaoConferencia,
} from './conferencia.models';

import {
  converterQuantidade,
  validarQuantidade,
} from './movimentacao.utils';

export function validarQuantidadeContada(
  valor: string,
  unidade: string,
): string | null {
  return validarQuantidade(valor, unidade, {
    permitirZero: true,
  });
}

export function calcularDivergencia(
  saldoReferencia: number,
  quantidadeContada: number,
): number {
  return Number(
    (quantidadeContada - saldoReferencia).toFixed(3),
  );
}

export function classificarConferencia(
  divergencia: number,
): SituacaoConferencia {
  if (divergencia > 0) {
    return 'sobra';
  }

  if (divergencia < 0) {
    return 'falta';
  }

  return 'sem_divergencia';
}

function validarProduto(
  sku: string,
  produto: Produto | undefined,
): string | null {
  if (!produto || produto.sku !== sku) {
    return 'Selecione um produto válido.';
  }

  if (!produto.ativo) {
    return 'Selecione um produto ativo.';
  }

  if (
    !Number.isFinite(produto.estoque) ||
    produto.estoque < 0
  ) {
    return 'O saldo de referência está indisponível.';
  }

  return null;
}

function validarData(valor: string): string | null {
  if (
    !valor.trim() ||
    !Number.isFinite(Date.parse(valor))
  ) {
    return 'Informe uma data de ocorrência válida.';
  }

  return null;
}

export function validarConferencia(
  dados: DadosConferencia,
  produto: Produto | undefined,
): string | null {
  const erroProduto = validarProduto(
    dados.produtoSku,
    produto,
  );

  if (erroProduto || !produto) {
    return erroProduto ?? 'Selecione um produto válido.';
  }

  const erroQuantidade = validarQuantidadeContada(
    dados.quantidadeContada,
    produto.unidade,
  );

  if (erroQuantidade) {
    return erroQuantidade;
  }

  const quantidadeContada = converterQuantidade(
    dados.quantidadeContada,
  );

  const divergencia = calcularDivergencia(
    produto.estoque,
    quantidadeContada,
  );

  if (
    divergencia !== 0 &&
    !dados.justificativa.trim()
  ) {
    return 'Informe a justificativa da divergência.';
  }

  return validarData(dados.dataOcorrencia);
}

export function criarPreviaConferencia(
  dados: DadosConferencia,
  produto: Produto,
): PreviaConferencia {
  const erro = validarConferencia(dados, produto);

  if (erro) {
    throw new Error(erro);
  }

  const quantidadeContada = converterQuantidade(
    dados.quantidadeContada,
  );

  const divergencia = calcularDivergencia(
    produto.estoque,
    quantidadeContada,
  );

  return {
    dados: { ...dados },
    produtoNome: produto.nome,
    unidade: produto.unidade,
    saldoReferencia: produto.estoque,
    quantidadeContada,
    divergencia,
    situacao: classificarConferencia(divergencia),
  };
}

export function validarOcorrencia(
  dados: DadosOcorrencia,
  produto: Produto | undefined,
): string | null {
  const erroProduto = validarProduto(
    dados.produtoSku,
    produto,
  );

  if (erroProduto || !produto) {
    return erroProduto ?? 'Selecione um produto válido.';
  }

  if (
    dados.tipo !== 'perda' &&
    dados.tipo !== 'avaria'
  ) {
    return 'Selecione um tipo de ocorrência válido.';
  }

  const erroQuantidade = validarQuantidade(
    dados.quantidade,
    produto.unidade,
  );

  if (erroQuantidade) {
    return erroQuantidade;
  }

  const quantidade = converterQuantidade(
    dados.quantidade,
  );

  if (quantidade > produto.estoque) {
    return (
      `A quantidade informada (${quantidade} ${produto.unidade}) ` +
      `ultrapassa o saldo de referência ` +
      `(${produto.estoque} ${produto.unidade}).`
    );
  }

  if (!dados.justificativa.trim()) {
    return 'Informe a justificativa da ocorrência.';
  }

  return validarData(dados.dataOcorrencia);
}

export function criarPreviaOcorrencia(
  dados: DadosOcorrencia,
  produto: Produto,
): PreviaOcorrencia {
  const erro = validarOcorrencia(dados, produto);

  if (erro) {
    throw new Error(erro);
  }

  return {
    dados: { ...dados },
    produtoNome: produto.nome,
    unidade: produto.unidade,
    saldoReferencia: produto.estoque,
    quantidade: converterQuantidade(dados.quantidade),
  };
}