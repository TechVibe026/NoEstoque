import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-em-desenvolvimento',
  imports: [RouterLink],
  template: `
    <section class="pagina">
      <p class="contexto">NoEstoque / {{ titulo }}</p>
      <h1>{{ titulo }}</h1>

      <div class="aviso">
        <h2>Em desenvolvimento</h2>
        <p>Esta funcionalidade ainda nao esta disponivel.</p>
        <a routerLink="/produtos">Voltar para Produtos</a>
      </div>
    </section>
  `,
  styles: [`
    .pagina {
      padding: clamp(16px, 4vw, 32px);
    }

    .contexto {
      color: var(--color-muted);
      font-size: 13px;
    }

    h1 {
      font-size: 26px;
      margin-bottom: 24px;
    }

    .aviso {
      padding: 24px;
      background: var(--color-card);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
    }

    h2 {
      font-size: 18px;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: var(--color-primary);
      font-weight: 600;
    }
  `],
})
export class EmDesenvolvimento {
  private readonly route = inject(ActivatedRoute);

  get titulo(): string {
    return this.route.snapshot.data['titulo'] ?? 'NoEstoque';
  }
}
