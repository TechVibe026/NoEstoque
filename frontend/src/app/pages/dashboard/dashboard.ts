import { Component } from '@angular/core';

import {
  classificarEstoque,
  SituacaoEstoque,
} from '../../core/estoque/classificacao-estoque';

import { Produto } from '../../core/estoque/produto.models';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-dashboard',
  imports: [Feedback],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly produtos: Produto[] = criarProdutosDemo();

  situacaoEstoque(produto: Produto): SituacaoEstoque {
    return classificarEstoque(produto);
  }

  get totalProdutos(): number {
    return this.produtos.length;
  }

  get totalEstoqueBaixo(): number {
    return this.produtos.filter(
      (produto) => this.situacaoEstoque(produto) === 'baixo',
    ).length;
  }

  get totalSemEstoque(): number {
    return this.produtos.filter(
      (produto) => this.situacaoEstoque(produto) === 'zerado',
    ).length;
  }

  get produtosCriticos(): Produto[] {
    return this.produtos.filter((produto) => {
      const situacao = this.situacaoEstoque(produto);

      return situacao === 'baixo' || situacao === 'zerado';
    });
  }
}
