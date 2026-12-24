import { HttpErrorResponse, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Sessao } from './core/auth/auth.models';
import { AuthService } from './core/auth/auth.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('Navegacao do NoEstoque', () => {
  let sessao: Sessao | null;
  let consultas: number;

  beforeEach(() => {
    consultas = 0;
    sessao = { usuarioId: 'u', empresaId: 'e', membroId: 'm', perfil: 'dono', expiraEm: Date.now() + 60000 };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([(req) => {
          if (req.url !== '/api/v1/auth/me') throw new Error('Requisição inesperada');
          consultas++;
          return sessao
            ? of(new HttpResponse({ body: sessao }))
            : throwError(() => new HttpErrorResponse({ status: 401 }));
        }])),
      ],
    });
  });

  it('mostra orientação para link ausente', async () => {
    const harness = await RouterTestingHarness.create('/redefinir-senha');
    expect(harness.routeNativeElement?.textContent).toContain('Link inválido');
    expect(harness.routeNativeElement?.querySelector('form')).toBeNull();
  });

  it('redireciona a raiz para o dashboard', async () => {
    await RouterTestingHarness.create('/');
    expect(consultas).toBe(1);

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('permite navegar para produtos', async () => {
    await RouterTestingHarness.create('/produtos');

    expect(TestBed.inject(Router).url).toBe('/produtos');
  });

  it('deve abrir a pagina de movimentacoes', async () => {
    const harness = await RouterTestingHarness.create(
      '/movimentacoes',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/movimentacoes');

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim(),
    ).toBe('Movimentações');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Nova movimentação');

    expect(harness.routeNativeElement?.textContent)
      .not.toContain('Em desenvolvimento');
  });

  it('deve abrir a pagina de conferencia', async () => {
    const harness = await RouterTestingHarness.create(
      '/conferencia',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/conferencia');

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim(),
    ).toBe('Conferência de estoque');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Nova conferência');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Perdas e avarias');

    expect(harness.routeNativeElement?.textContent)
      .not.toContain('Em desenvolvimento');
  });

  it('deve abrir a pagina de aprovacoes', async () => {
    const harness = await RouterTestingHarness.create(
      '/aprovacoes',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/aprovacoes');

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim(),
    ).toBe('Aprovações');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Solicitações');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Nenhuma solicitação selecionada');

    expect(
      harness.routeNativeElement
        ?.querySelectorAll('.solicitacao-item')
        .length,
    ).toBe(3);

    expect(harness.routeNativeElement?.textContent)
      .not.toContain('Em desenvolvimento');
  });

  it('deve abrir a pagina de equipe', async () => {
    const harness = await RouterTestingHarness.create(
      '/equipe',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/equipe');

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim(),
    ).toBe('Equipe e permissões');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Membros da equipe');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Convidar membro');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Ambiente demonstrativo');

    expect(
      harness.routeNativeElement
        ?.querySelectorAll('.membro')
        .length,
    ).toBe(5);

    expect(harness.routeNativeElement?.textContent)
      .not.toContain('Em desenvolvimento');
  });

  it('deve abrir as configuracoes da empresa', async () => {
    const harness = await RouterTestingHarness.create(
      '/personalizacao',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/personalizacao');

    expect(
      harness.routeNativeElement
        ?.querySelector('h1')
        ?.textContent?.trim(),
    ).toBe('Configurações da empresa');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Identificação da empresa');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Pré-visualização');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Ambiente demonstrativo');

    expect(harness.routeNativeElement?.textContent)
      .not.toContain('Em desenvolvimento');
  });

  it('redireciona uma rota inexistente', async () => {
    await RouterTestingHarness.create('/rota-inexistente');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it.each(['/login', '/recuperar-senha', '/equipe'])('valida uma vez ao abrir %s', async (url) => {
    sessao = { ...sessao!, perfil: 'funcionario' };
    await RouterTestingHarness.create(url);
    expect(consultas).toBe(1);
    expect(TestBed.inject(AuthService).sessao()).toEqual(sessao);
    expect(TestBed.inject(Router).url).toBe(url === '/equipe' ? '/acesso-negado' : '/produtos');
  });

  it('deve abrir a tela de login', async () => {
    sessao = null;
    const harness = await RouterTestingHarness.create('/login');

    expect(TestBed.inject(Router).url).toBe('/login');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Entre na sua conta');
  });

  it('deve abrir a tela de recuperacao de senha', async () => {
    sessao = null;
    const harness = await RouterTestingHarness.create(
      '/recuperar-senha',
    );

    expect(TestBed.inject(Router).url)
      .toBe('/recuperar-senha');

    expect(harness.routeNativeElement?.textContent)
      .toContain('Esqueceu sua senha?');
  });
});
