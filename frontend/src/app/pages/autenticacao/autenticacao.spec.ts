import { authInterceptor } from '../../core/auth/auth.interceptor';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { capturarLink, consumirLink } from '../../core/auth/link-redefinicao';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Autenticacao } from './autenticacao';

describe('Autenticacao', () => {
  let fixture: ComponentFixture<Autenticacao>;
  let component: Autenticacao;

  let http: HttpTestingController;

  afterEach(() => http.verify());

  function csrf() {
    http.expectOne('/api/v1/auth/csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
  }

  async function preparar(modo: 'login' | 'recuperacao' | 'redefinicao') {
    await TestBed.configureTestingModule({
      imports: [Autenticacao],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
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

    http = TestBed.inject(HttpTestingController);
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

  it('rejeita credenciais sem exibir o erro interno', async () => {
    await preparar('login');

    component.formularioLogin.setValue({
      email: 'teste@example.com',
      senha: 'senha-ficticia',
    });

    component.entrar();

    expect(component.carregando()).toBe(true);
    csrf();
    http.expectOne('/api/v1/auth/login').flush('interno', { status: 401, statusText: 'Unauthorized' });
    expect(component.carregando()).toBe(false);
    expect(component.mensagemErro).toBe('E-mail ou senha inválidos.');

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
    component.recuperarSenha();
    csrf();
    http.expectOne('/api/v1/auth/recuperar-senha').flush(null, { status: 503, statusText: 'Unavailable' });
    expect(component.mensagemErro).toContain('indisponível');
    expect(component.solicitacaoConfirmada).toBe(false);
    component.recuperarSenha();
    csrf();
    http.expectOne('/api/v1/auth/recuperar-senha').flush({}, { status: 202, statusText: 'Accepted' });
    expect(component.solicitacaoConfirmada).toBe(true);
  });

  it('remove o fragmento, valida bytes e confirmação e só aceita 204', async () => {
    const token = 'a'.repeat(43);
    const anterior = location.href;
    history.replaceState(null, '', '/redefinir-senha#token=' + token);
    capturarLink();
    expect(location.hash).toBe('');
    history.replaceState(null, '', anterior);
    await preparar('redefinicao');
    expect(consumirLink()).toBe('');
    expect(fixture.nativeElement.textContent).not.toContain(token);
    const form = component.formularioRedefinicao;
    const senha = 's'.repeat(12);
    form.setValue({ senha, confirmacao: 'outra' });
    expect(form.invalid).toBe(true);
    form.setValue({ senha: 'á'.repeat(36), confirmacao: 'á'.repeat(36) });
    expect(form.valid).toBe(true);
    form.setValue({ senha: 'á'.repeat(37), confirmacao: 'á'.repeat(37) });
    component.redefinirSenha();
    http.expectNone('/api/v1/auth/redefinir-senha');
    form.setValue({ senha, confirmacao: senha });
    component.redefinirSenha();
    csrf();
    const envio = http.expectOne('/api/v1/auth/redefinir-senha');
    expect(envio.request.body).toEqual({ token, senha });
    envio.flush(null, { status: 400, statusText: 'Bad Request' });
    expect(component.solicitacaoConfirmada).toBe(false);
    expect(component.mensagemErro).toContain('expirado');
    form.setValue({ senha, confirmacao: senha });
    component.redefinirSenha();
    csrf();
    http.expectOne('/api/v1/auth/redefinir-senha').flush(null, { status: 204, statusText: 'No Content' });
    expect(component.solicitacaoConfirmada).toBe(true);
    expect(form.controls.senha.value).toBe('');
  });

  it('deve impedir novo envio durante carregamento', async () => {
    await preparar('login');

    component.formularioLogin.setValue({
      email: 'teste@example.com',
      senha: 'senha-ficticia',
    });

    component.entrar();
    component.entrar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.auth-link-recuperacao').hasAttribute('href')).toBe(false);
    csrf();

    expect(component.mensagemErro).toBe('');

    expect(
      fixture.nativeElement.querySelector('button[type="submit"]').disabled,
    ).toBe(true);
    http.expectOne('/api/v1/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
  });

  it('mantém o contrato de login para senhas existentes de até 72 caracteres', async () => {
    await preparar('login');
    const senha = component.formularioLogin.controls.senha;
    senha.setValue('á'.repeat(72));
    expect(senha.valid).toBe(true);
    senha.setValue('á'.repeat(73));
    expect(senha.invalid).toBe(true);
  });

  it('não atribui 401 do CSRF às credenciais e não envia o POST', async () => {
    await preparar('login');
    component.formularioLogin.setValue({ email: 'teste@example.org', senha: 'á'.repeat(37) });
    expect(component.formularioLogin.valid).toBe(true);
    component.entrar();
    http.expectOne('/api/v1/auth/csrf').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectNone('/api/v1/auth/login');
    expect(component.mensagemErro).toContain('verificação de segurança');
    expect(component.mensagemErro).not.toContain('senha inválidos');
  });

  it('avisa sobre saída durante a recuperação e não repete uma escrita incerta', async () => {
    await preparar('recuperacao');
    component.formularioRecuperacao.setValue({ email: 'teste@example.org' });
    component.recuperarSenha();
    csrf();
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
    http.expectOne('/api/v1/auth/recuperar-senha').error(new ProgressEvent('timeout'));
    expect(component.mensagemErro).toContain('Confira seu e-mail');
    expect(component.solicitacaoConfirmada).toBe(false);
    http.expectNone('/api/v1/auth/recuperar-senha');
  });
});
