import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  ViewChild,
} from '@angular/core';

import {
  classificarEstoque,
  SituacaoEstoque,
} from '../../core/estoque/classificacao-estoque';

import { Produto } from '../../core/estoque/produto.models';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

import { Feedback } from '../../shared/feedback/feedback';
import { TipoFeedback } from '../../shared/feedback/feedback.models';

@Component({
  imports: [Feedback],
  selector: 'app-produtos',
  styleUrl: './produtos.scss',
  templateUrl: './produtos.html',
})
export class Produtos {
  termoBusca = '';
  mostrarFormulario = false;
  erroFormulario = '';
  produtoEmEdicao: Produto | null = null;
  mensagemPagina = '';
  tipoMensagemPagina: TipoFeedback = 'aviso';
  produtoSelecionado: Produto | null = null;

  novoProduto = {
    nome: '',
    sku: '',
    categoria: '',
    unidade: '',
    estoqueMinimo: 0,
  };

  produtos: Produto[] = criarProdutosDemo();

  filtroStatus: 'todos' | SituacaoEstoque = 'todos';

  @ViewChild('tituloDetalhes')
  private tituloDetalhes?: ElementRef<HTMLHeadingElement>;

  private readonly detector = inject(ChangeDetectorRef);

  situacaoEstoque(produto: Produto): SituacaoEstoque {
    return classificarEstoque(produto);
  }

  get produtosFiltrados(): Produto[] {
    const termo = this.termoBusca.toLowerCase().trim();

    return this.produtos.filter((produto) => {
      const correspondeBusca =
        produto.nome.toLowerCase().includes(termo) ||
        produto.sku.toLowerCase().includes(termo);

      if (!correspondeBusca) {
        return false;
      }

      return (
        this.filtroStatus === 'todos' ||
        this.situacaoEstoque(produto) === this.filtroStatus
      );
    });
  }

  // Total de produtos cadastrados, incluindo os inativos.
  get totalProdutos(): number {
    return this.produtos.length;
  }

  // Produtos ativos com estoque baixo.
  get totalEstoqueBaixo(): number {
    return this.produtos.filter(
      (produto) => this.situacaoEstoque(produto) === 'baixo',
    ).length;
  }

  // Produtos ativos com estoque zerado.
  get totalSemEstoque(): number {
    return this.produtos.filter(
      (produto) => this.situacaoEstoque(produto) === 'zerado',
    ).length;
  }

  // Barra que compara o estoque atual com o mínimo.
  // O preenchimento fica limitado a 100%.
  nivelEstoque(produto: Produto): number {
    const minimo = produto.estoqueMinimo;

    if (minimo <= 0) {
      return produto.estoque > 0 ? 100 : 0;
    }

    return Math.min(
      100,
      Math.max(0, (produto.estoque / (minimo * 2)) * 100),
    );
  }

  abrirFormulario(): void {
    this.mensagemPagina = '';
    this.mostrarFormulario = true;
  }

  fecharFormulario(): void {
    this.mostrarFormulario = false;
    this.produtoEmEdicao = null;

    this.novoProduto = {
      nome: '',
      sku: '',
      categoria: '',
      unidade: '',
      estoqueMinimo: 0,
    };

    this.erroFormulario = '';
  }

  formatarNome(nome: string): string {
    const texto = nome.trim().toLowerCase();

    if (!texto) {
      return '';
    }

    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  editarProduto(produto: Produto): void {
    this.mensagemPagina = '';
    this.produtoEmEdicao = produto;

    this.novoProduto = {
      nome: produto.nome,
      sku: produto.sku,
      categoria: produto.categoria,
      unidade: produto.unidade,
      estoqueMinimo: produto.estoqueMinimo,
    };

    this.erroFormulario = '';
    this.mostrarFormulario = true;
  }

  verDetalhes(produto: Produto): void {
    this.produtoSelecionado = produto;
    this.detector.detectChanges();
    this.tituloDetalhes?.nativeElement.focus();
  }

  inativarProduto(produto: Produto): void {
    this.mensagemPagina = '';

    if (produto.estoque > 0) {
      this.tipoMensagemPagina = 'aviso';

      this.mensagemPagina =
        'O produto precisa estar com estoque zerado para ser inativado.';

      return;
    }

    produto.ativo = false;

    this.tipoMensagemPagina = 'aviso';

    this.mensagemPagina =
      'Produto inativado na demonstração. Nenhuma alteração foi enviada ao servidor.';
  }

  salvarProduto(): void {
    this.erroFormulario = '';
    this.mensagemPagina = '';

    if (
      !this.novoProduto.nome.trim() ||
      !this.novoProduto.sku.trim() ||
      !this.novoProduto.unidade
    ) {
      this.erroFormulario =
        'Preencha nome, SKU e unidade antes de salvar.';

      return;
    }

    const skuJaExiste = this.produtos.some(
      (produto) =>
        produto !== this.produtoEmEdicao &&
        produto.sku.toLowerCase() ===
          this.novoProduto.sku.trim().toLowerCase(),
    );

    if (skuJaExiste) {
      this.erroFormulario =
        'Já existe um produto cadastrado com esse SKU.';

      return;
    }

    if (!Number.isFinite(this.novoProduto.estoqueMinimo)) {
      this.erroFormulario =
        'Informe um estoque mínimo válido.';

      return;
    }

    if (this.novoProduto.estoqueMinimo < 0) {
      this.erroFormulario =
        'O estoque mínimo não pode ser negativo.';

      return;
    }

    if (this.produtoEmEdicao) {
      this.produtoEmEdicao.nome =
        this.formatarNome(this.novoProduto.nome);

      this.produtoEmEdicao.sku =
        this.novoProduto.sku.trim().toUpperCase();

      this.produtoEmEdicao.categoria =
        this.novoProduto.categoria.trim();

      this.produtoEmEdicao.unidade =
        this.novoProduto.unidade;

      this.produtoEmEdicao.estoqueMinimo =
        this.novoProduto.estoqueMinimo;

      this.tipoMensagemPagina = 'aviso';

      this.mensagemPagina =
        'Produto editado na demonstração. Nenhuma alteração foi enviada ao servidor.';

      this.fecharFormulario();
      return;
    }

    this.produtos.push({
      nome: this.formatarNome(this.novoProduto.nome),
      sku: this.novoProduto.sku.trim().toUpperCase(),
      categoria: this.novoProduto.categoria.trim(),
      unidade: this.novoProduto.unidade,
      estoque: 0,
      estoqueMinimo: this.novoProduto.estoqueMinimo,
      ativo: true,
    });

    this.tipoMensagemPagina = 'aviso';

    this.mensagemPagina =
      'Produto cadastrado na demonstração. Nenhuma alteração foi enviada ao servidor.';

    this.fecharFormulario();
  }
}