import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Produtos } from './produtos';

describe('Produtos', () => {
  let component: Produtos;
  let fixture: ComponentFixture<Produtos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Produtos],
    }).compileComponents();

    fixture = TestBed.createComponent(Produtos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function preencherProduto(): void {
    component.abrirFormulario();
    component.novoProduto = {
      nome: '  Produto teste  ',
      sku: '  tst-001  ',
      categoria: 'Teste',
      unidade: 'UN',
      estoqueMinimo: 0,
    };
  }

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve cadastrar produto ativo com estoque inicial zero', () => {
    preencherProduto();
    const total = component.totalProdutos;

    component.salvarProduto();

    expect(component.totalProdutos).toBe(total + 1);
    expect(component.produtos.find(p => p.sku === 'TST-001'))
      .toMatchObject({
        nome: 'Produto teste',
        estoque: 0,
        estoqueMinimo: 0,
        ativo: true,
      });
    expect(component.mostrarFormulario).toBe(false);
  });

  for (const campo of ['nome', 'sku', 'unidade'] as const) {
    it(`deve recusar cadastro sem ${campo}`, () => {
      preencherProduto();
      component.novoProduto[campo] = '';
      const total = component.totalProdutos;

      component.salvarProduto();

      expect(component.totalProdutos).toBe(total);
      expect(component.erroFormulario).not.toBe('');
    });
  }

  it('deve recusar SKU duplicado ignorando caixa e espacos', () => {
    preencherProduto();
    component.novoProduto.sku = '  arr-001  ';
    const total = component.totalProdutos;

    component.salvarProduto();

    expect(component.totalProdutos).toBe(total);
    expect(component.erroFormulario).toContain('SKU');
  });

  for (const minimo of [-1, NaN, Infinity]) {
    it(`deve recusar estoque minimo invalido: ${minimo}`, () => {
      preencherProduto();
      component.novoProduto.estoqueMinimo = minimo;
      const total = component.totalProdutos;

      component.salvarProduto();

      expect(component.totalProdutos).toBe(total);
      expect(component.erroFormulario).not.toBe('');
    });
  }

  it('deve editar produto sem alterar seu saldo', () => {
    const produto = component.produtos[0];
    const saldo = produto.estoque;
    const total = component.totalProdutos;

    component.editarProduto(produto);
    component.novoProduto.nome = 'Produto atualizado';
    component.novoProduto.estoqueMinimo = 3;
    component.salvarProduto();

    expect(produto.nome).toBe('Produto atualizado');
    expect(produto.estoqueMinimo).toBe(3);
    expect(produto.estoque).toBe(saldo);
    expect(component.totalProdutos).toBe(total);
    expect(component.erroFormulario).toBe('');
  });

  it('deve impedir SKU duplicado durante edicao', () => {
    const produto = component.produtos[0];
    const skuOriginal = produto.sku;

    component.editarProduto(produto);
    component.novoProduto.sku = component.produtos[1].sku;
    component.salvarProduto();

    expect(produto.sku).toBe(skuOriginal);
    expect(component.erroFormulario).toContain('SKU');
  });

  it('deve buscar por nome ignorando caixa e espacos', () => {
    component.termoBusca = '  ARROZ  ';
    expect(component.produtosFiltrados.map(p => p.sku))
      .toEqual(['ARR-001']);
  });

  it('deve buscar por SKU', () => {
    component.termoBusca = 'caf-003';
    expect(component.produtosFiltrados.map(p => p.sku))
      .toEqual(['CAF-003']);
  });

  it('deve retornar lista vazia quando nao encontra produto', () => {
    component.termoBusca = 'produto inexistente';
    expect(component.produtosFiltrados).toEqual([]);
  });

  it('deve classificar saldo igual ao minimo como baixo', () => {
    component.filtroStatus = 'baixo';

    expect(component.produtosFiltrados.map(p => p.sku))
      .toContain('OLE-005');
    expect(component.totalEstoqueBaixo).toBe(2);
  });

  it('deve filtrar estoque adequado', () => {
    component.filtroStatus = 'adequado';

    expect(component.produtosFiltrados.map(p => p.sku))
      .toEqual(['ARR-001', 'CAF-003', 'DET-006']);
  });

  it('deve separar estoque zerado do estoque baixo', () => {
    component.filtroStatus = 'zerado';

    expect(component.produtosFiltrados.map(p => p.sku))
      .toEqual(['ACU-004']);
    expect(component.totalSemEstoque).toBe(1);
  });

  it('deve combinar busca e filtro', () => {
    component.termoBusca = 'OLE-005';
    component.filtroStatus = 'baixo';
    expect(component.produtosFiltrados.length).toBe(1);

    component.filtroStatus = 'adequado';
    expect(component.produtosFiltrados.length).toBe(0);
  });

  it('deve impedir inativacao de produto com saldo positivo na demo', () => {
    const produto = component.produtos[0];

    component.inativarProduto(produto);

    expect(produto.ativo).toBe(true);
    expect(component.mensagemPagina).not.toBe('');
  });

  it('deve inativar produto zerado sem excluir seu cadastro', () => {
    const produto = component.produtos.find(p => p.sku === 'ACU-004')!;
    const total = component.totalProdutos;

    component.inativarProduto(produto);
    component.filtroStatus = 'inativo';

    expect(produto.ativo).toBe(false);
    expect(component.totalProdutos).toBe(total);
    expect(component.totalSemEstoque).toBe(0);
    expect(component.produtosFiltrados).toContain(produto);
  });

  it('deve selecionar produto para visualizar detalhes', () => {
    const produto = component.produtos[0];

    component.verDetalhes(produto);

    expect(component.produtoSelecionado).toBe(produto);
  });

  it('deve cancelar edicao sem alterar produto', () => {
    const produto = component.produtos[0];
    const nomeOriginal = produto.nome;

    component.editarProduto(produto);
    component.novoProduto.nome = 'Alteracao cancelada';
    component.fecharFormulario();

    expect(produto.nome).toBe(nomeOriginal);
    expect(component.produtoEmEdicao).toBeNull();
    expect(component.mostrarFormulario).toBe(false);
  });
});
