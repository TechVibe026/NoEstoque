import { Component, input, output } from '@angular/core';
import { TipoFeedback } from './feedback.models';

@Component({
  selector: 'app-feedback',
  imports: [],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
})
export class Feedback {
  readonly tipo = input.required<TipoFeedback>();
  readonly titulo = input.required<string>();
  readonly mensagem = input('');
  readonly textoAcao = input('');
  readonly acaoDesabilitada = input(false);

  readonly acao = output<void>();

  executarAcao(): void {
    if (!this.acaoDesabilitada() && this.textoAcao()) {
      this.acao.emit();
    }
  }
}