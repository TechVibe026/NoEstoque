import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import { AuthService, FalhaCsrf, OperacaoSuperada } from '../../core/auth/auth.service';
import { consumirLink } from '../../core/auth/link-redefinicao';
import { destinoInicial } from '../../core/auth/permissions';
import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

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

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly modoRedefinicao = this.rota.snapshot.data['modo'] === 'redefinicao';
  private token = this.modoRedefinicao ? consumirLink() : '';
  readonly linkInvalido = this.modoRedefinicao && !this.token;
  readonly aviso = this.rota.snapshot.queryParams?.['aviso'];

  readonly modoRecuperacao =
    this.rota.snapshot.data['modo'] === 'recuperacao';

  readonly carregando = signal(false);

  mostrarSenha = false;
  solicitacaoConfirmada = false;
  mensagemErro = '';

  readonly formularioLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
    senha: ['', [Validators.required, Validators.maxLength(72), Validators.pattern(/\S/)]],
  });

  readonly formularioRecuperacao = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
  });

  @HostListener('window:beforeunload', ['$event'])
  avisarSaida(evento: BeforeUnloadEvent): void {
    if (this.carregando()) evento.preventDefault();
  }

  alternarVisibilidadeSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  readonly formularioRedefinicao = this.fb.nonNullable.group({
    senha: ['', [
      Validators.required, Validators.minLength(12), Validators.maxLength(72),
      Validators.pattern(/\S/),
      (campo: AbstractControl) => new TextEncoder().encode(campo.value).length > 72 ? { bytes: true } : null,
    ]],
    confirmacao: ['', Validators.required],
  }, {
    validators: (grupo: AbstractControl) => grupo.value.senha === grupo.value.confirmacao ? null : { diferentes: true },
  });

  entrar(): void {
    if (this.carregando()) return;
    this.mensagemErro = '';
    if (this.formularioLogin.invalid) {
      this.formularioLogin.markAllAsTouched();
      return;
    }
    const dados = this.formularioLogin.getRawValue();
    this.formularioLogin.controls.senha.reset();
    this.mostrarSenha = false;
    this.enviar(this.auth.entrar(dados), (sessao) => {
      void this.router.navigate([destinoInicial(sessao.perfil)], { replaceUrl: true, info: sessao });
    });
  }

  recuperarSenha(): void {
    if (this.carregando() || this.solicitacaoConfirmada) return;
    this.mensagemErro = '';
    if (this.formularioRecuperacao.invalid) {
      this.formularioRecuperacao.markAllAsTouched();
      return;
    }
    this.enviar(this.auth.recuperarSenha(this.formularioRecuperacao.controls.email.value), () => {
      this.solicitacaoConfirmada = true;
    });
  }

  redefinirSenha(): void {
    if (!this.token || this.carregando()) return;
    this.mensagemErro = '';
    if (this.formularioRedefinicao.invalid) {
      this.formularioRedefinicao.markAllAsTouched();
      return;
    }
    const senha = this.formularioRedefinicao.controls.senha.value;
    this.formularioRedefinicao.reset();
    this.enviar(this.auth.redefinirSenha(this.token, senha), () => {
      this.token = '';
      this.solicitacaoConfirmada = true;
    });
  }

  private enviar<T>(pedido: Observable<T>, sucesso: (valor: T) => void): void {
    this.carregando.set(true);
    pedido.pipe(
      takeUntilDestroyed(this.destroy),
      finalize(() => this.carregando.set(false)),
    ).subscribe({
      next: (valor) => {
        this.carregando.set(false);
        sucesso(valor);
      },
      error: (erro: unknown) => {
        const status = erro instanceof HttpErrorResponse ? erro.status : 0;
        if (erro instanceof FalhaCsrf) {
          this.mensagemErro = 'Não foi possível preparar a verificação de segurança. Nenhum dado do formulário foi enviado.';
        } else if (erro instanceof OperacaoSuperada) {
          this.mensagemErro = 'A sessão mudou. Verifique o resultado antes de tentar novamente.';
        } else if (status === 403) {
          this.mensagemErro = 'A verificação de segurança falhou. Tente novamente.';
        } else if (status === 401 && !this.modoRecuperacao && !this.modoRedefinicao) {
          this.mensagemErro = 'E-mail ou senha inválidos.';
        } else if (status === 400 && this.modoRedefinicao) {
          this.mensagemErro = 'Verifique a senha ou solicite outro link. Este pode ter expirado ou já ter sido usado.';
        } else if (status === 503 && this.modoRecuperacao) {
          this.mensagemErro = 'Serviço de recuperação por e-mail indisponível. Tente mais tarde.';
        } else if (status === 400) {
          this.mensagemErro = 'Verifique os dados informados.';
        } else {
          this.mensagemErro = this.modoRedefinicao
            ? 'Alteração sem confirmação. Tente entrar com a nova senha antes de solicitar outro link.'
            : this.modoRecuperacao
              ? 'Envio sem confirmação. Confira seu e-mail antes de solicitar outro link.'
              : 'Não foi possível confirmar a entrada. Verifique sua sessão.';
        }
      },
    });
  }
}
