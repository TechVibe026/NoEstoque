
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('Navegacao do NoEstoque', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  it('redireciona a raiz para o dashboard', async () => {
    await RouterTestingHarness.create('/');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('permite navegar para produtos', async () => {
    await RouterTestingHarness.create('/produtos');

    expect(TestBed.inject(Router).url).toBe('/produtos');
  });

  const paginas = [
    { rota: 'movimentacoes', titulo: 'Movimentações' },
    { rota: 'conferencia', titulo: 'Conferência' },
    { rota: 'aprovacoes', titulo: 'Aprovações' },
    { rota: 'equipe', titulo: 'Equipe' },
    { rota: 'personalizacao', titulo: 'Personalização' },
  ];

  for (const pagina of paginas) {
    it(`abre a pagina ${pagina.rota}`, async () => {
      const harness = await RouterTestingHarness.create(
        `/${pagina.rota}`,
      );

      expect(TestBed.inject(Router).url)
        .toBe(`/${pagina.rota}`);

      expect(
        harness.routeNativeElement
          ?.querySelector('h1')
          ?.textContent?.trim(),
      ).toBe(pagina.titulo);

      expect(harness.routeNativeElement?.textContent)
        .toContain('Em desenvolvimento');
    });
  }

  it('redireciona uma rota inexistente', async () => {
    await RouterTestingHarness.create('/rota-inexistente');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });
});
