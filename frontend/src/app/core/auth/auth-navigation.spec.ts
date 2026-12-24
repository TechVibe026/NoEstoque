import { HttpErrorResponse, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Sessao } from './auth.models';
import { protegerArea } from './auth.guard';
import { sessaoEstaValida } from './session.utils';

@Component({
  template: '<h1>Pagina de teste</h1>',
})
class PaginaTeste {}

describe('Navegacao protegida', () => {
  let sessao: Sessao | null;

  beforeEach(() => {
    sessao = null;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'produtos',
            component: PaginaTeste,
            canActivate: [protegerArea('produtos')],
          },
          {
            path: 'aprovacoes',
            component: PaginaTeste,
            canActivate: [protegerArea('aprovacoes')],
          },
          {
            path: 'login',
            component: PaginaTeste,
          },
          {
            path: 'acesso-negado',
            component: PaginaTeste,
          },
        ]),
        provideHttpClient(withInterceptors([(req) => {
          if (req.url !== '/api/v1/auth/me') throw new Error('Requisição inesperada');
          return sessao && sessaoEstaValida(sessao)
            ? of(new HttpResponse({ body: sessao }))
            : throwError(() => new HttpErrorResponse({ status: 401 }));
        }])),
      ],
    });
  });

  it('bloqueia acesso direto sem sessao', async () => {
    await RouterTestingHarness.create('/produtos');

    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('bloqueia acesso direto sem permissao', async () => {
    sessao = {
      empresaId: 'empresa',
      membroId: 'membro',
      usuarioId: 'teste',
      perfil: 'funcionario',
      expiraEm: Date.now() + 60000,
    };

    await RouterTestingHarness.create('/aprovacoes');

    expect(TestBed.inject(Router).url)
      .toBe('/acesso-negado');
  });

  it('permite acesso direto autorizado', async () => {
    sessao = {
      empresaId: 'empresa',
      membroId: 'membro',
      usuarioId: 'teste',
      perfil: 'gerente',
      expiraEm: Date.now() + 60000,
    };

    await RouterTestingHarness.create('/aprovacoes');

    expect(TestBed.inject(Router).url)
      .toBe('/aprovacoes');
  });

  it('redireciona sessao expirada ao login', async () => {
    sessao = {
      empresaId: 'empresa',
      membroId: 'membro',
      usuarioId: 'teste',
      perfil: 'dono',
      expiraEm: Date.now() - 1000,
    };

    await RouterTestingHarness.create('/produtos');

    expect(TestBed.inject(Router).url).toBe('/login');
  });
});
