import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { computed, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { catchError, defer, finalize, map, Observable, shareReplay, tap, throwError } from 'rxjs';
import { Sessao } from './auth.models';
import { sessaoEstaValida } from './session.utils';

const base = '/api/v1/auth';

function abrirCanal(): BroadcastChannel | null {
  try {
    return typeof window.BroadcastChannel === 'function'
      ? new window.BroadcastChannel('noestoque-auth') : null;
  } catch {
    // Em ambientes restritos, a retomada e os guards ainda revalidam a sessão.
    return null;
  }
}

type Situacao = 'desconhecida' | 'anonima' | 'autenticada' | 'indisponivel'
  | 'prazo' | 'retomada' | 'entrada-incerta' | 'saida-incerta';

export class FalhaCsrf extends Error {
  constructor(readonly status: number) {
    super('Não foi possível preparar a requisição.');
  }
}

export class OperacaoSuperada extends Error {}

function confirmar(status: number) {
  return map((resposta: HttpResponse<unknown>) => {
    if (resposta.status !== status) throw new Error('Resposta inesperada.');
  });
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly estado = signal<Sessao | null>(null);
  private readonly fase = signal<Situacao>('desconhecida');
  private readonly canal = abrirCanal();
  private prazo?: ReturnType<typeof setTimeout>;
  private consulta?: Observable<Sessao>;
  private escrevendo = false;
  private reverVisitante = false;
  private versao = 0;
  private destinoPendente?: UrlTree;

  get destinoRetomada(): UrlTree | undefined { return this.destinoPendente; }

  readonly situacao = this.fase.asReadonly();
  readonly sessao = computed(() => this.fase() === 'autenticada' ? this.estado() : null);
  // O outlet acompanha a identidade, não o prazo nem o bloqueio temporário.
  readonly contextoPrivado = computed(() => {
    const s = this.estado();
    return s ? [JSON.stringify([s.usuarioId, s.empresaId, s.membroId, s.perfil])] : [];
  });
  readonly recusa = signal(false);

  get geracao(): number { return this.versao; }

  constructor() {
    if (this.canal) {
      this.canal.onmessage = ({ data }) => {
        if (data !== 'saida' && data !== 'redefinicao' && data !== 'troca') return;
        const rota = this.router.routerState.snapshot.root.firstChild?.routeConfig?.path;
        if (rota === 'redefinir-senha') {
          // Não cancelar o envio nem remontar a tela que consumiu o token.
          if (!this.escrevendo) this.encerrarSessao('desconhecida');
          else this.fase.set('desconhecida');
          return;
        }
        if (rota === 'login' || rota === 'recuperar-senha') {
          if (this.escrevendo) {
            this.reverVisitante = true;
            if (rota === 'login') this.invalidarConsultas();
          } else if (data === 'saida') {
            this.encerrarSessao();
          } else {
            this.revalidarVisitante();
          }
          return;
        }
        const privada = !!this.estado() || !!this.consulta;
        this.encerrarSessao(data === 'saida' ? 'anonima' : 'desconhecida');
        if (privada && this.escrevendo) this.bloquear('indisponivel');
        else if (privada) void this.router.navigateByUrl('/login', { replaceUrl: true, onSameUrlNavigation: 'reload' });
      };
    }
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.prazo);
      this.canal?.close();
    });
  }

  private revalidarVisitante(): void {
    this.encerrarSessao('desconhecida');
    this.bloquear('retomada');
    void this.router.navigateByUrl(this.router.url, { replaceUrl: true, onSameUrlNavigation: 'reload' });
  }

  consultarSessao(): Observable<Sessao> {
    return defer(() => {
      if (this.escrevendo) throw new OperacaoSuperada();
      if (this.consulta) return this.consulta;
      const atual = this.versao;
      const pedido: Observable<Sessao> = this.http.get<Sessao>(base + '/me').pipe(
        map((sessao) => {
          this.conferir(atual);
          return this.registrar(sessao);
        }),
        catchError((erro: unknown) => {
          this.conferir(atual);
          if (erro instanceof HttpErrorResponse && erro.status === 401) {
            this.confirmarRevogacao();
          } else {
            this.destinoPendente = this.router.currentNavigation()?.initialUrl;
            this.bloquear('indisponivel');
          }
          return throwError(() => erro);
        }),
        finalize(() => {
          if (this.consulta === pedido) this.consulta = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: true }),
      );
      this.consulta = pedido;
      return pedido;
    });
  }

  entrar(dados: { email: string; senha: string }) {
    return this.escrever('login', this.http.post<Sessao>(base + '/login', dados), (sessao) => {
      this.registrar(sessao);
      this.canal?.postMessage('troca');
    });
  }

  sair() {
    return this.escrever('logout', this.http.post(base + '/logout', null, { observe: 'response' })
      .pipe(confirmar(204)), () => {
        this.encerrarSessao();
        this.canal?.postMessage('saida');
      });
  }

  recuperarSenha(email: string) {
    return this.escrever('recuperar', this.http.post(base + '/recuperar-senha', { email },
      { observe: 'response' }).pipe(confirmar(202)));
  }

  redefinirSenha(token: string, senha: string) {
    return this.escrever('redefinir', this.http.post(base + '/redefinir-senha', { token, senha },
      { observe: 'response' }).pipe(confirmar(204)), () => {
        // A versão da credencial será revalidada na próxima consulta ao servidor.
        this.encerrarSessao('desconhecida');
        this.canal?.postMessage('redefinicao');
      });
  }

  private escrever<T>(acao: 'login' | 'logout' | 'recuperar' | 'redefinir',
                      pedido: Observable<T>, sucesso?: (valor: T) => void): Observable<T> {
    return defer(() => {
      if (this.escrevendo) throw new OperacaoSuperada();
      this.escrevendo = true;
      this.invalidarConsultas();
      const atual = this.versao;
      return pedido.pipe(
        tap((valor) => {
          this.conferir(atual);
          sucesso?.(valor);
        }),
        catchError((erro: unknown) => {
          this.conferir(atual);
          const status = erro instanceof HttpErrorResponse || erro instanceof FalhaCsrf ? erro.status : 0;
          if (status === 401) {
            const ativa = !!this.estado();
            this.confirmarRevogacao();
            if (ativa && acao === 'logout') this.irParaLogin();
          } else if (!(erro instanceof FalhaCsrf) && (status >= 500 || status < 400)) {
            if (acao === 'logout' && this.fase() !== 'retomada') this.bloquear('saida-incerta');
            if (acao === 'login') this.bloquear('entrada-incerta');
          }
          return throwError(() => erro);
        }),
        finalize(() => {
          this.escrevendo = false;
          if (this.reverVisitante) {
            this.reverVisitante = false;
            queueMicrotask(() => this.revalidarVisitante());
          }
        }),
      );
    });
  }

  private conferir(versao: number): void {
    if (versao !== this.versao) throw new OperacaoSuperada();
  }

  private invalidarConsultas(): void {
    this.versao++;
    this.consulta = undefined;
  }

  encerrarSessao(fase: 'anonima' | 'desconhecida' = 'anonima'): void {
    this.invalidarConsultas();
    clearTimeout(this.prazo);
    this.destinoPendente = undefined;
    this.estado.set(null);
    this.fase.set(fase);
    this.recusa.set(false);
  }

  private confirmarRevogacao(): void {
    const ativa = !!this.estado();
    this.encerrarSessao();
    if (ativa) this.canal?.postMessage('saida');
  }

  expirar(): void {
    this.confirmarRevogacao();
    this.irParaLogin();
  }

  private irParaLogin(): void {
    void this.router.navigate(['/login'], { replaceUrl: true, queryParams: { aviso: 'expirada' } });
  }

  suspender(): void {
    if (this.estado() && (this.sessao() || this.escrevendo)) {
      // A suspensão bloqueia a tela sem invalidar o logout em andamento.
      if (!this.escrevendo) this.invalidarConsultas();
      this.bloquear('retomada');
    }
  }

  private bloquear(fase: 'retomada' | 'prazo' | 'indisponivel' | 'saida-incerta' | 'entrada-incerta'): void {
    clearTimeout(this.prazo);
    this.fase.set(fase);
  }

  private registrar(sessao: Sessao): Sessao {
    if (!sessao || !sessaoEstaValida(sessao) ||
        !['dono', 'gerente', 'funcionario'].includes(sessao.perfil) ||
        ![sessao.usuarioId, sessao.empresaId, sessao.membroId].every(
          (id) => typeof id === 'string' && id.trim().length > 0,
        )) {
      throw new Error('Sessão inválida.');
    }
    clearTimeout(this.prazo);
    this.destinoPendente = undefined;
    this.estado.set(sessao);
    this.fase.set('autenticada');
    // O prazo é uma referência. Só uma nova ação ou retomada consulta o servidor.
    this.prazo = setTimeout(() => this.bloquear('prazo'), sessao.expiraEm - Date.now());
    return sessao;
  }
}
