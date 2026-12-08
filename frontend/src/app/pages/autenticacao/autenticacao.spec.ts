import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Autenticacao } from './autenticacao';

describe('Autenticacao', () => {
  let fixture: ComponentFixture<Autenticacao>;
  let component: Autenticacao;

  async function preparar(modo: 'login' | 'recuperacao') {
    await TestBed.configureTestingModule({
      imports: [Autenticacao],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: { modo },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Autenticacao);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('deve renderizar a tela de login', async () => {
    await preparar('login');

    expect(component).toBeTruthy();
    expect(component.modoRecuperacao).toBe(false);
    expect(fixture.nativeElement.textContent)
      .toContain('Entre na sua conta');
  });

  it('deve impedir login com campos vazios', async () => {
    await preparar('login');

    component.entrar();

    expect(component.formularioLogin.invalid).toBe(true);
    expect(component.formularioLogin.controls.email.touched).toBe(true);
    expect(component.formularioLogin.controls.senha.touched).toBe(true);
  });

  it('deve rejeitar email invalido no login', async () => {
    await preparar('login');

    component.formularioLogin.setValue({
      email: 'email-invalido',
      senha: 'senha-ficticia',
    });

    expect(component.formularioLogin.invalid).toBe(true);
  });

  it('deve alternar a visibilidade da senha', async () => {
    await preparar('login');

    const botao: HTMLButtonElement =
      fixture.nativeElement.querySelector('.auth-visibilidade');

    const campo: HTMLInputElement =
      fixture.nativeElement.querySelector('#login-senha');

    botao.click();
    await fixture.whenStable();

    expect(component.mostrarSenha).toBe(true);
    expect(campo.type).toBe('text');

    botao.click();
    await fixture.whenStable();

    expect(component.mostrarSenha).toBe(false);
    expect(campo.type).toBe('password');
  });

  it('deve informar indisponibilidade sem simular login', async () => {
    await preparar('login');

    component.formularioLogin.setValue({
      email: 'teste@example.com',
      senha: 'senha-ficticia',
    });

    component.entrar();

    expect(component.mensagemErro)
      .toContain('ainda não está disponível');

    expect(component.formularioLogin.controls.senha.value)
      .toBe('');
  });

  it('deve renderizar a recuperacao de senha', async () => {
    await preparar('recuperacao');

    expect(component.modoRecuperacao).toBe(true);
    expect(fixture.nativeElement.textContent)
      .toContain('Esqueceu sua senha?');
  });

  it('deve impedir recuperacao com email vazio', async () => {
    await preparar('recuperacao');

    component.recuperarSenha();

    expect(component.formularioRecuperacao.invalid).toBe(true);
    expect(component.formularioRecuperacao.controls.email.touched)
      .toBe(true);

    expect(component.solicitacaoConfirmada).toBe(false);
  });

  it('deve rejeitar email invalido na recuperacao', async () => {
    await preparar('recuperacao');

    component.formularioRecuperacao.setValue({
      email: 'invalido',
    });

    expect(component.formularioRecuperacao.invalid).toBe(true);
  });

  it('nao deve confirmar envio sem resposta do backend', async () => {
    await preparar('recuperacao');

    component.formularioRecuperacao.setValue({
      email: 'teste@example.com',
    });

    component.recuperarSenha();

    expect(component.solicitacaoConfirmada).toBe(false);
    expect(component.mensagemErro)
      .toContain('ainda não está disponível');
  });

  it('deve impedir novo envio durante carregamento', async () => {
    await preparar('login');

    component.formularioLogin.setValue({
      email: 'teste@example.com',
      senha: 'senha-ficticia',
    });

    component.carregando.set(true);
    component.entrar();

    await fixture.whenStable();

    expect(component.mensagemErro).toBe('');

    expect(
      fixture.nativeElement.querySelector('button[type="submit"]').disabled,
    ).toBe(true);
  });
});