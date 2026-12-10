import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-autenticacao',
  imports: [ReactiveFormsModule, RouterLink, Feedback],
  templateUrl: './autenticacao.html',
  styleUrl: './autenticacao.scss',
})
export class Autenticacao {
  private readonly fb = inject(FormBuilder);
  private readonly rota = inject(ActivatedRoute);

  readonly modoRecuperacao =
    this.rota.snapshot.data['modo'] === 'recuperacao';

  readonly carregando = signal(false);

  mostrarSenha = false;
  solicitacaoConfirmada = false;
  mensagemErro = '';

  readonly formularioLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  readonly formularioRecuperacao = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  alternarVisibilidadeSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  entrar(): void {
    if (this.carregando()) {
      return;
    }

    this.mensagemErro = '';

    if (this.formularioLogin.invalid) {
      this.formularioLogin.markAllAsTouched();
      return;
    }

    this.mensagemErro =
      'O serviço de autenticação ainda não está disponível.';

    this.formularioLogin.controls.senha.reset();
  }

  recuperarSenha(): void {
    if (this.carregando()) {
      return;
    }

    this.mensagemErro = '';

    if (this.formularioRecuperacao.invalid) {
      this.formularioRecuperacao.markAllAsTouched();
      return;
    }

    this.mensagemErro =
      'O serviço de recuperação ainda não está disponível.';
  }
}