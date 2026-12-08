import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dashboard } from './dashboard';
import { Produtos } from '../produtos/produtos';
import { criarProdutosDemo } from '../../core/estoque/produtos-demo';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard, Produtos],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve classificar saldo igual ao minimo como baixo e critico', () => {
    const produto = component.produtos[0];
    produto.estoque = produto.estoqueMinimo;

    expect(component.totalEstoqueBaixo).toBe(3);
    expect(component.produtosCriticos).toContain(produto);
  });

  it('deve contar estoque zerado separadamente', () => {
    expect(component.totalSemEstoque).toBe(1);
    expect(component.totalEstoqueBaixo).toBe(2);
    expect(component.produtosCriticos.length).toBe(3);
  });

  it('deve excluir produto acima do minimo dos itens criticos', () => {
    const produto = component.produtos[0];
    produto.estoque = produto.estoqueMinimo + 1;

    expect(component.produtosCriticos).not.toContain(produto);
  });

  it('deve excluir produto inativo com estoque baixo dos alertas', () => {
    const produto = component.produtos[1];
    produto.ativo = false;

    expect(component.totalEstoqueBaixo).toBe(1);
    expect(component.produtosCriticos).not.toContain(produto);
  });

  it('deve excluir produto inativo com estoque zerado dos alertas', () => {
    const produto = component.produtos[3];
    produto.ativo = false;

    expect(component.totalSemEstoque).toBe(0);
    expect(component.produtosCriticos).not.toContain(produto);
  });

  it('deve incluir produtos inativos no total cadastrado', () => {
    component.produtos[0].ativo = false;

    expect(component.totalProdutos).toBe(6);
  });

  it('deve utilizar os mesmos dados iniciais do catalogo', () => {
    const fixtureProdutos = TestBed.createComponent(Produtos);
    const catalogo = fixtureProdutos.componentInstance;

    expect(component.produtos).toEqual(catalogo.produtos);
    expect(component.totalProdutos).toBe(catalogo.totalProdutos);
    expect(component.totalEstoqueBaixo).toBe(catalogo.totalEstoqueBaixo);
    expect(component.totalSemEstoque).toBe(catalogo.totalSemEstoque);
  });

  it('deve manter copias independentes dos dados demonstrativos', () => {
    const primeiraLista = criarProdutosDemo();
    const segundaLista = criarProdutosDemo();

    primeiraLista[0].estoque = 0;
    primeiraLista[0].ativo = false;

    expect(segundaLista[0].estoque).toBe(12);
    expect(segundaLista[0].ativo).toBe(true);
    expect(primeiraLista).not.toBe(segundaLista);
    expect(primeiraLista[0]).not.toBe(segundaLista[0]);
  });

  it('deve exibir os saldos criticos com unidade de medida', () => {
    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;
    const saldos = elemento.querySelectorAll('.critico-saldo strong');

    expect(saldos.length).toBe(3);

    const textos = Array.from(saldos).map(
      (saldo) => saldo.textContent?.trim(),
    );

    expect(textos).toContain('8 UN');
    expect(textos).toContain('0 UN');
    expect(textos).toContain('5 UN');
  });
});