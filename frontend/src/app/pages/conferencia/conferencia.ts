import { Component, computed, signal } from '@angular/core';

import { Produto } from '../../core/estoque/produto.models';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

import {
  buscarProdutosAtivos,
  converterQuantidade,
} from '../../core/estoque/movimentacao.utils';

import {
  DadosConferencia,
  DadosOcorrencia,
  PreviaConferencia,
  PreviaOcorrencia,
  TipoOcorrencia,
} from '../../core/estoque/conferencia.models';

import {
  calcularDivergencia,
  classificarConferencia,
  validarQuantidadeContada,
  validarConferencia,
  validarOcorrencia,
  criarPreviaConferencia,
  criarPreviaOcorrencia,
} from '../../core/estoque/conferencia.utils';

type ModoConferencia = 'contagem' | 'ocorrencia';

type RevisaoConferencia =
  | {
      readonly tipo: 'contagem';
      readonly previa: PreviaConferencia;
    }
  | {
      readonly tipo: 'ocorrencia';
      readonly previa: PreviaOcorrencia;
    };

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-conferencia',
  imports: [Feedback],
  templateUrl: './conferencia.html',
  styleUrl: './conferencia.scss',
})
export class Conferencia {
  private readonly produtos = criarProdutosDemo();

  readonly modo = signal<ModoConferencia>('contagem');
  readonly termoBusca = signal('');
  readonly produtoSku = signal('');
  readonly quantidade = signal('');
  readonly tipoOcorrencia = signal<TipoOcorrencia | ''>('');
  readonly justificativa = signal('');

  readonly dataOcorrencia = signal(
    this.obterDataLocal(),
  );

  readonly erroFormulario = signal('');
  readonly carregando = signal(false);

  readonly revisao = signal<RevisaoConferencia | null>(
    null,
  );

  readonly produtosEncontrados = computed(() =>
    buscarProdutosAtivos(
      this.produtos,
      this.termoBusca(),
    ),
  );

  readonly produtoSelecionado = computed(() =>
    this.produtos.find(
      (produto) =>
        produto.ativo &&
        produto.sku === this.produtoSku(),
    ),
  );

  readonly formularioBloqueado = computed(
    () => this.carregando() || this.revisao() !== null,
  );

  readonly comparacao = computed(() => {
    const produto = this.produtoSelecionado();

    if (
      this.modo() !== 'contagem' ||
      !produto ||
      !Number.isFinite(produto.estoque) ||
      produto.estoque < 0
    ) {
      return null;
    }

    const erro = validarQuantidadeContada(
      this.quantidade(),
      produto.unidade,
    );

    if (erro) {
      return null;
    }

    const quantidadeContada = converterQuantidade(
      this.quantidade(),
    );

    const divergencia = calcularDivergencia(
      produto.estoque,
      quantidadeContada,
    );

    return {
      saldoReferencia: produto.estoque,
      quantidadeContada,
      divergencia,
      situacao: classificarConferencia(divergencia),
      unidade: produto.unidade,
    };
  });

  alterarModo(modo: ModoConferencia): void {
    if (
      this.formularioBloqueado() ||
      this.modo() === modo
    ) {
      return;
    }

    this.modo.set(modo);
    this.limparFormulario();
  }

  alterarBusca(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.termoBusca.set(valor);
    this.produtoSku.set('');
    this.quantidade.set('');
    this.justificativa.set('');
    this.erroFormulario.set('');
  }

  selecionarProduto(produto: Produto): void {
    if (this.formularioBloqueado()) {
      return;
    }

    const produtoValido = this.produtos.find(
      (item) =>
        item.ativo &&
        item.sku === produto.sku,
    );

    if (!produtoValido) {
      return;
    }

    this.produtoSku.set(produtoValido.sku);
    this.termoBusca.set(produtoValido.nome);
    this.quantidade.set('');
    this.justificativa.set('');
    this.erroFormulario.set('');
  }

  removerProduto(): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.produtoSku.set('');
    this.termoBusca.set('');
    this.quantidade.set('');
    this.justificativa.set('');
    this.erroFormulario.set('');
  }

  alterarQuantidade(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.quantidade.set(valor);
    this.erroFormulario.set('');
  }

  alterarTipoOcorrencia(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.tipoOcorrencia.set(
      valor === 'perda' || valor === 'avaria'
        ? valor
        : '',
    );

    this.erroFormulario.set('');
  }

  alterarJustificativa(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.justificativa.set(valor);
    this.erroFormulario.set('');
  }

  alterarDataOcorrencia(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.dataOcorrencia.set(valor);
    this.erroFormulario.set('');
  }

  revisar(): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.erroFormulario.set('');

    const produto = this.produtoSelecionado();

    if (!produto) {
      this.erroFormulario.set(
        'Selecione um produto para continuar.',
      );

      return;
    }

    if (this.modo() === 'contagem') {
      this.revisarContagem(produto);
      return;
    }

    this.revisarOcorrencia(produto);
  }

  private revisarContagem(produto: Produto): void {
    const dados: DadosConferencia = {
      produtoSku: produto.sku,
      quantidadeContada: this.quantidade(),
      justificativa: this.justificativa().trim(),
      dataOcorrencia: this.dataOcorrencia(),
    };

    const erro = validarConferencia(dados, produto);

    if (erro) {
      this.erroFormulario.set(erro);
      return;
    }

    this.revisao.set({
      tipo: 'contagem',
      previa: criarPreviaConferencia(dados, produto),
    });
  }

  private revisarOcorrencia(produto: Produto): void {
    const tipo = this.tipoOcorrencia();

    if (!tipo) {
      this.erroFormulario.set(
        'Selecione o tipo de ocorrência.',
      );

      return;
    }

    const dados: DadosOcorrencia = {
      produtoSku: produto.sku,
      tipo,
      quantidade: this.quantidade(),
      justificativa: this.justificativa().trim(),
      dataOcorrencia: this.dataOcorrencia(),
    };

    const erro = validarOcorrencia(dados, produto);

    if (erro) {
      this.erroFormulario.set(erro);
      return;
    }

    this.revisao.set({
      tipo: 'ocorrencia',
      previa: criarPreviaOcorrencia(dados, produto),
    });
  }

  confirmar(): void {
    if (this.carregando() || !this.revisao()) {
      return;
    }

    this.erroFormulario.set(
      'O serviço de conferência e ocorrências ainda não está disponível. ' +
      'Nenhum registro ou alteração de estoque foi realizado.',
    );
  }

  voltar(): void {
    if (this.carregando()) {
      return;
    }

    this.revisao.set(null);
    this.erroFormulario.set('');
  }

  limparFormulario(): void {
    if (this.carregando()) {
      return;
    }

    this.termoBusca.set('');
    this.produtoSku.set('');
    this.quantidade.set('');
    this.tipoOcorrencia.set('');
    this.justificativa.set('');

    this.dataOcorrencia.set(
      this.obterDataLocal(),
    );

    this.erroFormulario.set('');
    this.revisao.set(null);
  }

  nomeOcorrencia(tipo: TipoOcorrencia): string {
    return tipo === 'perda'
      ? 'Perda de estoque'
      : 'Avaria';
  }

  formatarDivergencia(valor: number): string {
    const formatado = new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 3,
    }).format(valor);

    return valor > 0
      ? `+${formatado}`
      : formatado;
  }

  private obterDataLocal(): string {
    const agora = new Date();

    const dataLocal = new Date(
      agora.getTime() -
      agora.getTimezoneOffset() * 60_000,
    );

    return dataLocal.toISOString().slice(0, 16);
  }
}
