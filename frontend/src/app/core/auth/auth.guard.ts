import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Area } from './auth.models';
import { AuthService } from './auth.service';
import { podeAcessar } from './permissions';

export function protegerArea(area: Area): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const sessao = auth.obterSessaoValida();

    if (!sessao) {
      return router.createUrlTree(['/login']);
    }

    if (!podeAcessar(sessao.perfil, area)) {
      return router.createUrlTree(['/acesso-negado']);
    }

    return true;
  };
}
