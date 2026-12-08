import { Injectable, signal } from '@angular/core';
import { Sessao } from './auth.models';
import { sessaoEstaValida } from './session.utils';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly estado = signal<Sessao | null>(null);

  readonly sessao = this.estado.asReadonly();

  obterSessaoValida(): Sessao | null {
    const sessao = this.estado();

    if (!sessaoEstaValida(sessao)) {
      this.encerrarSessao();
      return null;
    }

    return sessao;
  }

  encerrarSessao(): void {
    this.estado.set(null);
  }
}