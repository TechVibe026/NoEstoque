import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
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
        {
          provide: AuthService,
          useValue: {
            obterSessaoValida: () => sessao,
          },
        },
      ],
    });
  });

  function executarGuard(area: Area) {
    return TestBed.runInInjectionContext(() =>
      protegerArea(area)(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
  }

  function autenticar(perfil: Perfil): void {
    sessao = {
      usuarioId: 'usuario-teste',
      perfil,
      expiraEm: Date.now() + 60000,
    };
  }

  it('redireciona usuario sem sessao ao login', () => {
    const router = TestBed.inject(Router);

    expect(executarGuard('produtos'))
      .toEqual(router.createUrlTree(['/login']));
  });

  it('permite acesso do dono ao dashboard', () => {
    autenticar('dono');
    expect(executarGuard('dashboard')).toBe(true);
  });

  it('permite acesso do gerente a equipe', () => {
    autenticar('gerente');
    expect(executarGuard('equipe')).toBe(true);
  });

  it('bloqueia configuracoes para gerente', () => {
    autenticar('gerente');

    const router = TestBed.inject(Router);

    expect(executarGuard('personalizacao'))
      .toEqual(router.createUrlTree(['/acesso-negado']));
  });

  it('permite consulta de produtos ao funcionario', () => {
    autenticar('funcionario');
    expect(executarGuard('produtos')).toBe(true);
  });

  it('bloqueia aprovacoes para funcionario', () => {
    autenticar('funcionario');

    const router = TestBed.inject(Router);

    expect(executarGuard('aprovacoes'))
      .toEqual(router.createUrlTree(['/acesso-negado']));
  });
});

describe('AuthService', () => {
  it('inicia sem sessao autenticada', () => {
    TestBed.configureTestingModule({});

    const auth = TestBed.inject(AuthService);

    expect(auth.sessao()).toBeNull();
    expect(auth.obterSessaoValida()).toBeNull();
  });
});
