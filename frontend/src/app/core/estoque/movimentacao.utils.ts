import { Produto } from './produto.models';
import {
  DadosMovimentacao,
  MotivoMovimentacao,
  PreviaMovimentacao,
  TipoMovimentacao,
} from './movimentacao.models';

const UNIDADES_INTEIRAS = ['UN', 'CX', 'PACOTE', 'PC'];
const UNIDADES_FRACIONAVEIS = ['KG', 'G', 'L', 'ML', 'M'];

export interface OpcoesValidacaoQuantidade {
  readonly permitirZero?: boolean;
}

export function motivosPermitidos(
  tipo: TipoMovimentacao,
): readonly MotivoMovimentacao[] {
  return tipo === 'entrada'
    ? ['recebimento']
    : ['venda', 'uso_interno'];
}

export function buscarProdutosAtivos(
  produtos: readonly Produto[],
  termo: string,
): Produto[] {
  const busca = termo.trim().toLowerCase();

  return produtos.filter(
    (produto) =>
      produto.ativo &&
      (
        produto.nome.toLowerCase().includes(busca) ||
        produto.sku.toLowerCase().includes(busca)
      ),
  );
}

export function converterQuantidade(valor: string): number {
  const texto = valor.trim().replace(',', '.');

  if (!/^\d+(?:\.\d+)?$/.test(texto)) {
    return NaN;
  }

  return Number(texto);
}

export function validarQuantidade(
  valor: string,
  unidade: string,
  opcoes: OpcoesValidacaoQuantidade = {},
): string | null {
  const quantidade = converterQuantidade(valor);
  const permitirZero = opcoes.permitirZero === true;

  if (
    !Number.isFinite(quantidade) ||
    quantidade < 0 ||
    (!permitirZero && quantidade === 0)
  ) {
    return permitirZero
      ? 'Informe uma quantidade válida, maior ou igual a zero.'
      : 'Informe uma quantidade positiva e válida.';
  }

  const unidadeNormalizada = unidade.trim().toUpperCase();
  const texto = valor.trim().replace(',', '.');
  const casasDecimais = texto.split('.')[1]?.length ?? 0;

  if (UNIDADES_INTEIRAS.includes(unidadeNormalizada)) {
    if (!Number.isSafeInteger(quantidade)) {
      return 'Esta unidade exige uma quantidade inteira.';
    }

    return null;
  }

  if (UNIDADES_FRACIONAVEIS.includes(unidadeNormalizada)) {
    if (casasDecimais > 3) {
      return 'Informe no máximo três casas decimais.';
    }

    if (!Number.isSafeInteger(Math.round(quantidade * 1000))) {
      return 'A quantidade informada é muito grande.';
    }

    return null;
  }

  return 'Unidade de medida não reconhecida.';
}

export function validarMovimentacao(
  dados: DadosMovimentacao,
  produto: Produto | undefined,
): string | null {
  if (dados.tipo !== 'entrada' && dados.tipo !== 'saida') {
    return 'Tipo de movimentação inválido.';
  }

  if (!produto || produto.sku !== dados.produtoSku) {
    return 'Selecione um produto válido.';
  }

  if (!produto.ativo) {
    return 'Produtos inativos não aceitam movimentações.';
  }

  if (!Number.isFinite(produto.estoque) || produto.estoque < 0) {
    return 'O saldo do produto está indisponível.';
  }

  const erroQuantidade = validarQuantidade(
    dados.quantidade,
    produto.unidade,
  );

  if (erroQuantidade) {
    return erroQuantidade;
  }

  const quantidade = converterQuantidade(dados.quantidade);

  if (dados.tipo === 'saida' && quantidade > produto.estoque) {
    return (
      `Saldo insuficiente. Você solicitou ${quantidade} ` +
      `${produto.unidade}, mas o saldo atual é ` +
      `${produto.estoque} ${produto.unidade}.`
    );
  }

  if (!motivosPermitidos(dados.tipo).includes(dados.motivo)) {
    return 'Selecione um motivo válido para a movimentação.';
  }

  if (
    !dados.dataOcorrencia.trim() ||
    !Number.isFinite(Date.parse(dados.dataOcorrencia))
  ) {
    return 'Informe uma data de ocorrência válida.';
  }

  return null;
}

export function criarPreviaMovimentacao(
  dados: DadosMovimentacao,
  produto: Produto,
): PreviaMovimentacao {
  const erro = validarMovimentacao(dados, produto);

  if (erro) {
    throw new Error(erro);
  }

  const quantidade = converterQuantidade(dados.quantidade);

  const saldoPrevisto =
    dados.tipo === 'entrada'
      ? produto.estoque + quantidade
      : produto.estoque - quantidade;

  if (!Number.isFinite(saldoPrevisto)) {
    throw new Error('Não foi possível calcular a prévia do saldo.');
  }

  return {
    dados: { ...dados },
    produtoNome: produto.nome,
    unidade: produto.unidade,
    saldoAtual: produto.estoque,
    saldoPrevisto: Number(saldoPrevisto.toFixed(3)),
  };
}