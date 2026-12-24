import { HttpErrorResponse, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { sessaoEstaValida } from './session.utils';
import { TestBed } from '@angular/core/testing';
import {
  RedirectCommand,
  Router,
  provideRouter,
} from '@angular/router';

import { Area, Perfil, Sessao } from './auth.models';
import { AuthService } from './auth.service';
import { protegerArea } from './auth.guard';
import { podeAcessar, destinoInicial } from './permissions';

describe('Permissoes de navegacao', () => {
  const areas: Area[] = [
    'dashboard',
    'produtos',
    'movimentacoes',
    'conferencia',
    'aprovacoes',
    'equipe',
    'personalizacao',
  ];

  it('permite todas as areas ao dono', () => {
    for (const area of areas) {
      expect(podeAcessar('dono', area)).toBe(true);
    }
  });

  it('limita as areas do gerente', () => {
    const permitidas: Area[] = [
      'produtos',
      'movimentacoes',
      'conferencia',
      'aprovacoes',
      'equipe',
    ];

    for (const area of areas) {
      expect(podeAcessar('gerente', area))
        .toBe(permitidas.includes(area));
    }
  });

  it('limita as areas do funcionario', () => {
    const permitidas: Area[] = [
      'produtos',
      'movimentacoes',
      'conferencia',
    ];

    for (const area of areas) {
      expect(podeAcessar('funcionario', area))
        .toBe(permitidas.includes(area));
    }
  });

  it('nega perfil desconhecido', () => {
    expect(
      podeAcessar('desconhecido' as Perfil, 'produtos'),
    ).toBe(false);
  });

  it('define destinos iniciais por perfil', () => {
    expect(destinoInicial('dono')).toBe('dashboard');
    expect(destinoInicial('gerente')).toBe('produtos');
    expect(destinoInicial('funcionario')).toBe('produtos');
  });
});

describe('Guard de autenticacao', () => {
  let sessao: Sessao | null;

  beforeEach(() => {
    sessao = null;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([(req) => {
          if (req.url !== '/api/v1/auth/me') throw new Error('Requisição inesperada');
          return sessao && sessaoEstaValida(sessao)
            ? of(new HttpResponse({ body: sessao }))
            : throwError(() => new HttpErrorResponse({ status: 401 }));
        }])),
      ],
    });
  });

  function executarGuard(area: Area) {
    return TestBed.runInInjectionContext(() =>
      firstValueFrom(protegerArea(area)()),
    );
  }

  function autenticar(perfil: Perfil): void {
    sessao = {
      empresaId: 'empresa',
      membroId: 'membro',
      usuarioId: 'usuario-teste',
      perfil,
      expiraEm: Date.now() + 60000,
    };
  }

  it('redireciona usuario sem sessao ao login', async () => {
    const router = TestBed.inject(Router);

    expect(await executarGuard('produtos'))
      .toEqual(router.createUrlTree(['/login']));
  });

  it('permite acesso do dono ao dashboard', async () => {
    autenticar('dono');
    expect(await executarGuard('dashboard')).toBe(true);
  });

  it('permite acesso do gerente a equipe', async () => {
    autenticar('gerente');
    expect(await executarGuard('equipe')).toBe(true);
  });

  it('bloqueia configuracoes para gerente', async () => {
    autenticar('gerente');

    const router = TestBed.inject(Router);

    const resultado = await executarGuard('personalizacao');
    expect(resultado instanceof RedirectCommand && resultado.redirectTo)
      .toEqual(router.createUrlTree(['/acesso-negado']));
  });

  it('permite consulta de produtos ao funcionario', async () => {
    autenticar('funcionario');
    expect(await executarGuard('produtos')).toBe(true);
  });

  it('bloqueia aprovacoes para funcionario', async () => {
    autenticar('funcionario');

    const router = TestBed.inject(Router);

    const resultado = await executarGuard('aprovacoes');
    expect(resultado instanceof RedirectCommand && resultado.redirectTo)
      .toEqual(router.createUrlTree(['/acesso-negado']));
  });
});

describe('AuthService', () => {
  it('inicia sem sessao autenticada', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });

    const auth = TestBed.inject(AuthService);

    expect(auth.sessao()).toBeNull();
  });
});
