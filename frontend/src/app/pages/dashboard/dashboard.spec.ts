import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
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
});
