import { Component, inject, signal } from '@angular/core';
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
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);

  protected readonly title = signal('NoEstoque');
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
        this.atualizarLayout();
        this.fecharMenu();
      });
  }

  private atualizarLayout(): void {
    let rota = this.router.routerState.snapshot.root;

    while (rota.firstChild) {
      rota = rota.firstChild;
    }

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