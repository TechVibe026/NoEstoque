import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { RedirectCommand, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Area, Sessao } from './auth.models';
import { AuthService } from './auth.service';
import { destinoInicial, podeAcessar } from './permissions';

// info existe apenas nesta navegação e não é gravado em history.state.
function redirecionar(router: Router, destino: string, sessao: Sessao) {
  return new RedirectCommand(router.createUrlTree([destino]), { info: sessao });
}

export function apenasVisitante() {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.situacao() === 'anonima') return true;
  const destino = (s: Sessao) => redirecionar(router, destinoInicial(s.perfil), s);
  return auth.consultarSessao().pipe(
    map(destino),
    catchError((erro: unknown) => of(erro instanceof HttpErrorResponse && erro.status === 401)),
  );
}

export function protegerArea(area?: Area | 'acesso-negado') {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const atual = auth.sessao();
    const decidir = (s: Sessao) => {
      if (!area) return redirecionar(router, destinoInicial(s.perfil), s);
      if (area === 'acesso-negado' || podeAcessar(s.perfil, area)) return true;
      return redirecionar(router, '/acesso-negado', s);
    };
    if (atual && router.currentNavigation()?.extras.info === atual && atual.expiraEm > Date.now()) {
      return of(decidir(atual));
    }
    const ativa = !!atual || ['prazo', 'retomada'].includes(auth.situacao());
    return auth.consultarSessao().pipe(
      map(decidir),
      catchError((erro: unknown) => {
        if (!(erro instanceof HttpErrorResponse) || erro.status !== 401) return of(false);
        return of(router.createUrlTree(['/login'], { queryParams: ativa ? { aviso: 'expirada' } : {} }));
      }),
    );
  };
}
