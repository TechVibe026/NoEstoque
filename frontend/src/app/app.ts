import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from './core/auth/auth.service';
import { destinoInicial } from './core/auth/permissions';
import { obterMenu } from './core/navigation/navigation';
import { Feedback } from './shared/feedback/feedback';
import { Component, computed, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';

@Component({
  imports: [Feedback, RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);

  protected readonly auth = inject(AuthService);
  protected readonly menu = computed(() => obterMenu(this.auth.sessao()?.perfil ?? null));
  protected readonly inicio = computed(() => {
    const sessao = this.auth.sessao();
    return sessao ? '/' + destinoInicial(sessao.perfil) : '/login';
  });
  private emSegundoPlano = false;
  protected readonly verificando = signal(false);
  protected readonly bloqueio = computed(() => {
    switch (this.auth.situacao()) {
      case 'indisponivel': return 'Não foi possível verificar a sessão. Confira a conexão.';
      case 'prazo': return 'Confirme sua sessão para continuar.';
      case 'retomada': return 'Confirme sua sessão ao voltar ao aplicativo.';
      case 'entrada-incerta': return 'Entrada sem confirmação. Verifique a sessão antes de tentar novamente.';
      case 'saida-incerta': return 'Saída sem confirmação. Sua sessão pode continuar ativa.';
      default: return '';
    }
  });

  protected readonly ocultarPrivado = computed(() =>
    this.verificando() || this.saindo() || !this.auth.sessao(),
  );

  @HostListener('document:visibilitychange')
  protected visibilidade(): void {
    if (document.hidden) this.suspender();
    else this.retomar();
  }

  @HostListener('window:pagehide')
  protected suspender(): void {
    this.emSegundoPlano = true;
    if (!this.layoutPublico()) this.auth.suspender();
  }

  @HostListener('window:pageshow')
  protected retomar(): void {
    if (document.hidden) return;
    this.emSegundoPlano = false;
    if (!this.layoutPublico() && this.auth.situacao() === 'retomada') void this.verificar();
  }

  protected async verificar(): Promise<void> {
    if (this.verificando() || this.saindo()) return;
    this.verificando.set(true);
    try {
      // Reexecuta o guard da página atual, inclusive após suspensão do PWA.
      await this.router.navigateByUrl(this.auth.destinoRetomada ?? this.router.url, {
        onSameUrlNavigation: 'reload', replaceUrl: true,
      });
    } finally {
      this.verificando.set(false);
    }
  }

  protected readonly saindo = signal(false);
  protected readonly erroSaida = signal('');

  protected sair(): void {
    if (this.saindo()) return;
    this.saindo.set(true);
    this.fecharMenu();
    this.erroSaida.set('');
    this.auth.sair().subscribe({
      next: () => {
        this.saindo.set(false);
        void this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: (erro: unknown) => {
        this.saindo.set(false);
        this.fecharMenu();
        this.erroSaida.set(erro instanceof HttpErrorResponse && erro.status === 403
          ? 'A verificação de segurança falhou. Tente sair novamente.'
          : 'A sessão pode continuar ativa. Verifique a conexão e tente sair novamente.');
        // A escrita libera a consulta no finalize do serviço.
        if (!this.emSegundoPlano) queueMicrotask(() => this.retomar());
      },
    });
  }

  protected readonly menuAberto = signal(false);
  protected readonly layoutPublico = signal(false);

  constructor() {
    this.atualizarLayout();

    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.auth.recusa.set(false);
        this.atualizarLayout();
        if (this.layoutPublico()) document.getElementById('fonte-noestoque')?.remove();
        else if (this.auth.sessao()) {
          this.carregarFonte();
          if (document.hidden) this.suspender();
        }
        this.fecharMenu();
      });
  }

  private carregarFonte(): void {
    if (document.getElementById('fonte-noestoque')) return;
    const fonte = document.createElement('link');
    fonte.id = 'fonte-noestoque';
    fonte.rel = 'stylesheet';
    fonte.referrerPolicy = 'no-referrer';
    fonte.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
    document.head.append(fonte);
  }

  private atualizarLayout(): void {
    let rota = this.router.routerState.snapshot.root;

    while (rota.firstChild) {
      rota = rota.firstChild;
    }

    if (rota.data['layoutPublico']) this.erroSaida.set('');
    this.layoutPublico.set(
      rota.data['layoutPublico'] === true,
    );
  }

  protected alternarMenu(): void {
    this.menuAberto.update((aberto) => !aberto);
  }

  protected fecharMenu(botaoMenu?: HTMLButtonElement): void {
    if (!this.menuAberto()) {
      return;
    }

    this.menuAberto.set(false);
    botaoMenu?.focus();
  }
}
