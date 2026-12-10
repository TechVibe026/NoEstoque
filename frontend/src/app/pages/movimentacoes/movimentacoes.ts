import { Component, computed, signal } from '@angular/core';

import { Produto } from '../../core/estoque/produto.models';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

import {
  DadosMovimentacao,
  MotivoMovimentacao,
  PreviaMovimentacao,
  TipoMovimentacao,
} from '../../core/estoque/movimentacao.models';

import {
  buscarProdutosAtivos,
  criarPreviaMovimentacao,
  motivosPermitidos,
  validarMovimentacao,
} from '../../core/estoque/movimentacao.utils';

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-movimentacoes',
  imports: [Feedback],
  templateUrl: './movimentacoes.html',
  styleUrl: './movimentacoes.scss',
})
export class Movimentacoes {
  private readonly produtos = criarProdutosDemo();

  readonly tipo = signal<TipoMovimentacao>('entrada');
  readonly termoBusca = signal('');
  readonly produtoSku = signal('');
  readonly quantidade = signal('');
  readonly motivo = signal<MotivoMovimentacao | ''>('');
  readonly dataOcorrencia = signal(this.obterDataLocal());

  readonly erroFormulario = signal('');
  readonly carregando = signal(false);
  readonly previa = signal<PreviaMovimentacao | null>(null);

  readonly produtosFiltrados = computed(() =>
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

  readonly motivosDisponiveis = computed(() =>
    motivosPermitidos(this.tipo()),
  );

  alterarTipo(tipo: TipoMovimentacao): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.tipo.set(tipo);
    this.motivo.set('');
    this.erroFormulario.set('');
  }

  buscarProduto(termo: string): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.termoBusca.set(termo);
    this.produtoSku.set('');
    this.erroFormulario.set('');
  }

  selecionarProduto(produto: Produto): void {
    if (this.carregando() || this.previa()) {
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
    this.termoBusca.set('');
    this.quantidade.set('');
    this.erroFormulario.set('');
  }

  removerProduto(): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.produtoSku.set('');
    this.quantidade.set('');
    this.termoBusca.set('');
    this.erroFormulario.set('');
  }

  alterarQuantidade(valor: string): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.quantidade.set(valor);
    this.erroFormulario.set('');
  }

  alterarMotivo(valor: string): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    const motivo = this.motivosDisponiveis().find(
      (item) => item === valor,
    );

    this.motivo.set(motivo ?? '');
    this.erroFormulario.set('');
  }

  alterarData(valor: string): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.dataOcorrencia.set(valor);
    this.erroFormulario.set('');
  }

  revisarMovimentacao(): void {
    if (this.carregando() || this.previa()) {
      return;
    }

    this.erroFormulario.set('');

    const produto = this.produtoSelecionado();
    const motivo = this.motivo();

    if (!produto) {
      this.erroFormulario.set(
        'Selecione um produto.',
      );
      return;
    }

    if (!motivo) {
      this.erroFormulario.set(
        'Selecione o motivo da movimentação.',
      );
      return;
    }

    const dados: DadosMovimentacao = {
      tipo: this.tipo(),
      produtoSku: produto.sku,
      quantidade: this.quantidade(),
      motivo,
      dataOcorrencia: this.dataOcorrencia(),
    };

    const erro = validarMovimentacao(
      dados,
      produto,
    );

    if (erro) {
      this.erroFormulario.set(erro);
      return;
    }

    try {
      this.previa.set(
        criarPreviaMovimentacao(dados, produto),
      );
    } catch {
      this.erroFormulario.set(
        'Não foi possível preparar a revisão.',
      );
    }
  }

  voltarEdicao(): void {
    if (this.carregando()) {
      return;
    }

    this.previa.set(null);
    this.erroFormulario.set('');
  }

  confirmarMovimentacao(): void {
    if (this.carregando() || !this.previa()) {
      return;
    }

    this.erroFormulario.set(
      'O serviço de movimentações ainda não está disponível. ' +
      'Nenhuma alteração foi realizada no estoque.',
    );
  }

  limparFormulario(): void {
    if (this.carregando()) {
      return;
    }

    this.previa.set(null);
    this.tipo.set('entrada');
    this.termoBusca.set('');
    this.produtoSku.set('');
    this.quantidade.set('');
    this.motivo.set('');
    this.dataOcorrencia.set(this.obterDataLocal());
    this.erroFormulario.set('');
  }

  nomeMotivo(motivo: MotivoMovimentacao): string {
    switch (motivo) {
      case 'recebimento':
        return 'Recebimento';

      case 'venda':
        return 'Venda';

      case 'uso_interno':
        return 'Uso interno';
    }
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
