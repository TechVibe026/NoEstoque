import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { Movimentacoes } from './movimentacoes';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

describe('Movimentacoes', () => {
  let component: Movimentacoes;
  let fixture: ComponentFixture<Movimentacoes>;

  const produto = criarProdutosDemo()[0];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Movimentacoes],
    }).compileComponents();

    fixture = TestBed.createComponent(Movimentacoes);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function preencherEntrada(): void {
    component.alterarTipo('entrada');
    component.selecionarProduto(produto);
    component.alterarQuantidade('3');
    component.alterarMotivo('recebimento');
  }

  function preencherSaida(): void {
    component.alterarTipo('saida');
    component.selecionarProduto(produto);
    component.alterarQuantidade('3');
    component.alterarMotivo('venda');
  }

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve renderizar a página de movimentações', () => {
    const titulo = fixture.nativeElement.querySelector('h1');

    expect(titulo.textContent).toContain('Movimentações');
  });

  it('deve iniciar com o tipo entrada', () => {
    expect(component.tipo()).toBe('entrada');
  });

  it('deve buscar produto pelo nome', () => {
    component.buscarProduto('arroz');

    expect(component.produtosFiltrados()).toHaveLength(1);
    expect(component.produtosFiltrados()[0].sku)
      .toBe('ARR-001');
  });

  it('deve buscar produto pelo SKU', () => {
    component.buscarProduto('CAF-003');

    expect(component.produtosFiltrados()).toHaveLength(1);
    expect(component.produtosFiltrados()[0].nome)
      .toBe('Café 500g');
  });

  it('deve apresentar lista vazia quando não encontrar produto', () => {
    component.buscarProduto('produto-inexistente');

    expect(component.produtosFiltrados()).toHaveLength(0);
  });

  it('deve selecionar um produto válido', () => {
    component.selecionarProduto(produto);

    expect(component.produtoSelecionado()?.sku)
      .toBe(produto.sku);

    expect(component.produtoSelecionado()?.estoque)
      .toBe(12);
  });

  it('deve limpar o produto e a quantidade ao remover seleção', () => {
    component.selecionarProduto(produto);
    component.alterarQuantidade('3');

    component.removerProduto();

    expect(component.produtoSelecionado()).toBeUndefined();
    expect(component.quantidade()).toBe('');
  });

  it('deve atualizar os motivos ao alterar o tipo', () => {
    component.alterarMotivo('recebimento');
    component.alterarTipo('saida');

    expect(component.motivo()).toBe('');
    expect(component.motivosDisponiveis()).toEqual([
      'venda',
      'uso_interno',
    ]);
  });

  it('deve impedir revisão sem produto', () => {
    component.revisarMovimentacao();

    expect(component.previa()).toBeNull();
    expect(component.erroFormulario())
      .toContain('Selecione um produto');
  });

  it('deve impedir revisão sem motivo', () => {
    component.selecionarProduto(produto);
    component.alterarQuantidade('3');

    component.revisarMovimentacao();

    expect(component.previa()).toBeNull();
    expect(component.erroFormulario())
      .toContain('Selecione o motivo');
  });

  it('deve impedir revisão com quantidade inválida', () => {
    preencherEntrada();
    component.alterarQuantidade('0');

    component.revisarMovimentacao();

    expect(component.previa()).toBeNull();
    expect(component.erroFormulario())
      .toContain('quantidade');
  });

  it('deve impedir saída superior ao saldo', () => {
    preencherSaida();
    component.alterarQuantidade('13');

    component.revisarMovimentacao();

    expect(component.previa()).toBeNull();
    expect(component.erroFormulario())
      .toContain('Saldo insuficiente');
  });

  it('deve gerar prévia de entrada', () => {
    preencherEntrada();
    component.revisarMovimentacao();

    expect(component.previa()?.saldoAtual).toBe(12);
    expect(component.previa()?.saldoPrevisto).toBe(15);
  });

  it('deve gerar prévia de saída', () => {
    preencherSaida();
    component.revisarMovimentacao();

    expect(component.previa()?.saldoAtual).toBe(12);
    expect(component.previa()?.saldoPrevisto).toBe(9);
  });

  it('deve preservar os campos ao voltar para edição', () => {
    preencherSaida();
    component.revisarMovimentacao();

    component.voltarEdicao();

    expect(component.previa()).toBeNull();
    expect(component.tipo()).toBe('saida');
    expect(component.produtoSku()).toBe(produto.sku);
    expect(component.quantidade()).toBe('3');
    expect(component.motivo()).toBe('venda');
  });

  it('deve impedir alteração dos campos durante a revisão', () => {
    preencherSaida();
    component.revisarMovimentacao();

    component.alterarQuantidade('5');

    expect(component.quantidade()).toBe('3');
    expect(component.previa()?.dados.quantidade).toBe('3');
  });

  it('deve informar indisponibilidade da API ao confirmar', () => {
    preencherEntrada();
    component.revisarMovimentacao();

    component.confirmarMovimentacao();

    expect(component.erroFormulario())
      .toContain('ainda não está disponível');

    expect(component.previa()).not.toBeNull();
  });

  it('não deve alterar saldo ao confirmar uma demonstração', () => {
    preencherSaida();
    component.revisarMovimentacao();

    component.confirmarMovimentacao();

    expect(component.produtoSelecionado()?.estoque).toBe(12);
    expect(component.previa()?.saldoAtual).toBe(12);
  });

  it('deve bloquear confirmação durante carregamento', () => {
    preencherEntrada();
    component.revisarMovimentacao();

    component.carregando.set(true);
    component.confirmarMovimentacao();

    expect(component.erroFormulario()).toBe('');
  });

  it('deve desabilitar os botões da revisão durante carregamento', async () => {
    preencherEntrada();
    component.revisarMovimentacao();
    component.carregando.set(true);

    await fixture.whenStable();

    const botao = fixture.nativeElement.querySelector(
      '.revisao .botao-primario',
    ) as HTMLButtonElement;

    expect(botao).not.toBeNull();
    expect(botao.disabled).toBe(true);
  });

  it('deve limpar todos os campos do formulário', () => {
    preencherSaida();

    component.limparFormulario();

    expect(component.tipo()).toBe('entrada');
    expect(component.produtoSku()).toBe('');
    expect(component.quantidade()).toBe('');
    expect(component.motivo()).toBe('');
    expect(component.termoBusca()).toBe('');
    expect(component.previa()).toBeNull();
    expect(component.erroFormulario()).toBe('');
  });

  it('deve selecionar o produto pela interface', async () => {
    const botao = fixture.nativeElement.querySelector(
      '.produto-opcao',
    ) as HTMLButtonElement;

    botao.click();

    await fixture.whenStable();

    expect(component.produtoSelecionado()?.sku)
      .toBe('ARR-001');

    expect(
      fixture.nativeElement.querySelector('.produto-selecionado'),
    ).not.toBeNull();
  });

  it('deve renderizar a etapa de revisão', async () => {
    preencherEntrada();
    component.revisarMovimentacao();

    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('.revisao'),
    ).not.toBeNull();

    expect(
      fixture.nativeElement.querySelector('.revisao-saldo')
        .textContent,
    ).toContain('15');
  });
});