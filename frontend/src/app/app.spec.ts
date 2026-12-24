import { Conferencia } from './pages/conferencia/conferencia';
import { capturarLink } from './core/auth/link-redefinicao';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { authInterceptor } from './core/auth/auth.interceptor';
import { Autenticacao } from './pages/autenticacao/autenticacao';
import { By } from '@angular/platform-browser';
import { AuthService } from './core/auth/auth.service';
import { Perfil } from './core/auth/auth.models';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  const base = '/api/v1/auth/';
  let http: HttpTestingController;
  let auth: AuthService;
  let canal: { onmessage: (evento: { data: string }) => void; postMessage: () => void; close: () => void };
  const sessao = (perfil: Perfil) => ({
    usuarioId: 'u', empresaId: 'e', membroId: 'm', perfil, expiraEm: Date.now() + 60000,
  });

  function autenticar(perfil: Perfil) {
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao(perfil));
  }

  afterEach(() => {
    document.getElementById('fonte-noestoque')?.remove();
    http.verify();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  beforeEach(async () => {
    canal = { onmessage: vi.fn(), postMessage: vi.fn(), close: vi.fn() };
    vi.stubGlobal('BroadcastChannel', class { constructor() { return canal; } });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });

  it('oculta o menu sem sessão e limita as áreas do funcionário', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const tela = fixture.nativeElement as HTMLElement;
    expect(tela.querySelector('nav')).toBeNull();
    autenticar('funcionario');
    fixture.detectChanges();
    expect(Array.from(tela.querySelectorAll('nav a'), (link) => link.getAttribute('href')))
      .toEqual(['/produtos', '/movimentacoes', '/conferencia']);
    expect(tela.querySelector('.sair')?.textContent).toContain('Sair');
  });

  it('should render the application navigation', () => {
    autenticar('dono');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('.sidebar-logo strong')?.textContent?.trim(),
    ).toBe('noestoque');

    expect(
      Array.from(compiled.querySelectorAll('.sidebar-nav a')).some(
        (link) => link.textContent?.includes('Produtos'),
      ),
    ).toBe(true);

    expect(compiled.querySelector('router-outlet')).not.toBeNull();
  });

  it('repete somente a consulta da rota original após 503 na abertura', async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const abrir = router.navigateByUrl('/conferencia');
    await vi.waitFor(() => http.expectOne(base + 'me').flush(null, { status: 503, statusText: 'Unavailable' }));
    expect(await abrir).toBe(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('nav')).toBeNull();
    fixture.nativeElement.querySelector('app-feedback button').click();
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await vi.waitFor(() => expect(router.url).toBe('/conferencia'));
    http.expectNone(base + 'login');
  });

  it('integra login, bloqueio de navegação, retomada, falha temporária e saída', async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const tela = fixture.nativeElement as HTMLElement;
    const abrir = router.navigateByUrl('/login');
    await vi.waitFor(() => http.expectOne(base + 'me').flush(null, { status: 401, statusText: 'Unauthorized' }));
    await abrir;
    fixture.detectChanges();
    const login: Autenticacao = fixture.debugElement.query(By.directive(Autenticacao)).componentInstance;
    login.formularioLogin.setValue({ email: 'teste@example.org', senha: 'teste-login' });
    login.entrar();
    login.entrar();
    const csrf = () => http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    csrf();
    const post = http.expectOne(base + 'login');
    expect(await router.navigateByUrl('/recuperar-senha')).toBe(false);
    expect(post.cancelled).toBe(false);
    post.flush(sessao('funcionario'));
    await vi.waitFor(() => expect(router.url).toBe('/produtos'));
    http.expectNone(base + 'me');
    fixture.detectChanges();
    expect(tela.querySelector('nav')).not.toBeNull();

    window.dispatchEvent(new Event('pagehide'));
    fixture.detectChanges();
    esperarBloqueio(tela);
    window.dispatchEvent(new Event('pageshow'));
    await vi.waitFor(() => http.expectOne(base + 'me').flush(null, { status: 503, statusText: 'Unavailable' }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(auth.situacao()).toBe('indisponivel');
    esperarBloqueio(tela);
    tela.querySelector<HTMLButtonElement>('app-feedback button')!.click();
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await fixture.whenStable();
    fixture.detectChanges();
    tela.querySelector<HTMLButtonElement>('.sair')!.click();
    csrf();
    http.expectOne(base + 'logout').flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => expect(router.url).toBe('/login'));
    fixture.detectChanges();
    expect(auth.situacao()).toBe('anonima');
    expect(tela.querySelector('nav')).toBeNull();
  });

  function esperarBloqueio(tela: HTMLElement) {
    const area = tela.querySelector<HTMLElement>('.app-layout')!;
    expect(area.style.display).toBe('none');
    expect(area.hasAttribute('inert')).toBe(true);
  }

  async function abrir(rota: string) {
    const oculto = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    const navegacao = router.navigateByUrl(rota);
    if (rota !== '/redefinir-senha') {
      const me = await vi.waitFor(() => http.expectOne(base + 'me'));
      if (rota === '/conferencia') me.flush(sessao('funcionario'));
      else me.flush(null, { status: 401, statusText: 'Unauthorized' });
    }
    await navegacao;
    fixture.detectChanges();
    const tela = fixture.nativeElement as HTMLElement;
    const conferencia = (): Conferencia => fixture.debugElement.query(By.directive(Conferencia)).componentInstance;
    if (rota === '/conferencia') {
      conferencia().produtoSku.set('ARR-001');
      conferencia().alterarQuantidade('7');
      conferencia().alterarJustificativa('Recontagem');
      fixture.detectChanges();
    }
    return { fixture, router, tela, conferencia, oculto };
  }

  it('preserva a Conferência durante suspensão, 503, recuperação e prazo local', async () => {
    const { fixture, tela, conferencia, oculto } = await abrir('/conferencia');
    const original = conferencia();
    const conferir = () => {
      expect(conferencia()).toBe(original);
      expect(original.produtoSku()).toBe('ARR-001');
      expect(tela.querySelector<HTMLInputElement>('#conferencia-quantidade')!.value).toBe('7');
      expect(tela.querySelector<HTMLTextAreaElement>('#conferencia-justificativa')!.value).toBe('Recontagem');
    };
    oculto.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    esperarBloqueio(tela);
    conferir();
    oculto.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    const me = await vi.waitFor(() => http.expectOne(base + 'me'));
    fixture.detectChanges();
    esperarBloqueio(tela);
    me.flush(null, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    fixture.detectChanges();
    esperarBloqueio(tela);
    conferir();
    tela.querySelector<HTMLButtonElement>('app-feedback button')!.click();
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await fixture.whenStable();
    fixture.detectChanges();
    conferir();
    expect(tela.querySelector('.app-layout')!.hasAttribute('inert')).toBe(false);

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    autenticar('funcionario');
    vi.advanceTimersByTime(60001);
    fixture.detectChanges();
    esperarBloqueio(tela);
    http.expectNone(base + 'me');
    vi.useRealTimers();
    tela.querySelector<HTMLButtonElement>('app-feedback button')!.click();
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await fixture.whenStable();
    fixture.detectChanges();
    conferir();
  });

  it.each(['usuarioId', 'empresaId', 'membroId', 'perfil'])('descarta o rascunho ao mudar %s', async (campo) => {
    const { fixture, conferencia } = await abrir('/conferencia');
    const original = conferencia();
    window.dispatchEvent(new Event('pagehide'));
    fixture.detectChanges();
    window.dispatchEvent(new Event('pageshow'));
    const me = await vi.waitFor(() => http.expectOne(base + 'me'));
    me.flush({ ...sessao('funcionario'), [campo]: campo === 'perfil' ? 'gerente' : 'outro' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(conferencia()).not.toBe(original);
    expect(conferencia().quantidade()).toBe('');
    expect(conferencia().justificativa()).toBe('');
  });

  it.each(['204', '403', 'csrf', 'timeout'])('suspende durante logout e reconcilia %s', async (caso) => {
    const { fixture, router, tela, conferencia } = await abrir('/conferencia');
    const original = conferencia();
    tela.querySelector<HTMLButtonElement>('.sair')!.click();
    const csrf = http.expectOne(base + 'csrf');
    if (caso !== 'csrf') csrf.flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    window.dispatchEvent(new Event('pagehide'));
    fixture.detectChanges();
    esperarBloqueio(tela);
    if (caso === '403') window.dispatchEvent(new Event('pageshow'));
    http.expectNone(base + 'me');
    if (caso === 'csrf') {
      csrf.error(new ProgressEvent('error'));
      http.expectNone(base + 'logout');
    } else {
      const saida = http.expectOne(base + 'logout');
      expect(saida.cancelled).toBe(false);
      if (caso === 'timeout') saida.error(new ProgressEvent('timeout'));
      else saida.flush(null, { status: Number(caso), statusText: caso === '204' ? 'No Content' : 'Forbidden' });
    }
    if (caso === '204') {
      await vi.waitFor(() => expect(router.url).toBe('/login'));
      fixture.detectChanges();
      expect(tela.querySelector('app-conferencia')).toBeNull();
      http.expectNone(base + 'me');
      window.dispatchEvent(new Event('pageshow'));
      const login: Autenticacao = fixture.debugElement.query(By.directive(Autenticacao)).componentInstance;
      login.formularioLogin.setValue({ email: 'outro@example.org', senha: 'teste-login' });
      login.entrar();
      http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'novo' });
      const outra = { ...sessao('funcionario'), usuarioId: 'outra-pessoa' };
      http.expectOne(base + 'login').flush(outra);
      await vi.waitFor(() => expect(router.url).toBe('/produtos'));
      fixture.detectChanges();
      const abrirNovamente = router.navigateByUrl('/conferencia');
      await vi.waitFor(() => http.expectOne(base + 'me').flush(outra));
      await abrirNovamente;
      fixture.detectChanges();
      expect(conferencia()).not.toBe(original);
      expect(conferencia().justificativa()).toBe('');
      expect(conferencia().quantidade()).toBe('');
      return;
    }
    fixture.detectChanges();
    esperarBloqueio(tela);
    if (caso !== '403') window.dispatchEvent(new Event('pageshow'));
    const me = await vi.waitFor(() => http.expectOne(base + 'me'));
    if (caso === 'timeout') me.flush(null, { status: 401, statusText: 'Unauthorized' });
    else me.flush(sessao('funcionario'));
    await fixture.whenStable();
    fixture.detectChanges();
    if (caso === 'timeout') expect(tela.querySelector('app-conferencia')).toBeNull();
    else expect(conferencia()).toBe(original);
    http.expectNone(base + 'logout');
  });

  it.each(['/login', '/recuperar-senha'])('reconcilia troca na tela %s sem interromper envio', async (rota) => {
    const { fixture, router } = await abrir(rota);
    if (rota === '/recuperar-senha') {
      const form: Autenticacao = fixture.debugElement.query(By.directive(Autenticacao)).componentInstance;
      form.formularioRecuperacao.setValue({ email: 'teste@example.org' });
      form.recuperarSenha();
      http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
      const envio = http.expectOne(base + 'recuperar-senha');
      canal.onmessage({ data: 'troca' });
      expect(envio.cancelled).toBe(false);
      http.expectNone(base + 'me');
      envio.flush({}, { status: 202, statusText: 'Accepted' });
      expect(form.solicitacaoConfirmada).toBe(true);
    } else {
      canal.onmessage({ data: 'troca' });
    }
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await vi.waitFor(() => expect(router.url).toBe('/produtos'));
    http.expectNone(base + 'login');
  });

  it('aguarda o login pendente e usa a identidade confirmada por /me após troca', async () => {
    const { fixture, router } = await abrir('/login');
    const login: Autenticacao = fixture.debugElement.query(By.directive(Autenticacao)).componentInstance;
    login.formularioLogin.setValue({ email: 'teste@example.org', senha: 'teste-login' });
    login.entrar();
    http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    const envio = http.expectOne(base + 'login');
    canal.onmessage({ data: 'troca' });
    expect(envio.cancelled).toBe(false);
    http.expectNone(base + 'me');
    envio.flush(sessao('dono'));
    expect(auth.sessao()).toBeNull();
    await vi.waitFor(() => http.expectOne(base + 'me').flush(sessao('funcionario')));
    await vi.waitFor(() => expect(router.url).toBe('/produtos'));
    expect(auth.sessao()?.perfil).toBe('funcionario');
    http.expectNone(base + 'login');
  });

  it('mantém a redefinição em andamento durante troca em outra aba', async () => {
    const anterior = location.href;
    history.replaceState(null, '', '/redefinir-senha#token=' + 'a'.repeat(43));
    capturarLink();
    history.replaceState(null, '', anterior);
    const { fixture, router } = await abrir('/redefinir-senha');
    const form: Autenticacao = fixture.debugElement.query(By.directive(Autenticacao)).componentInstance;
    const senha = 's'.repeat(12);
    form.formularioRedefinicao.setValue({ senha, confirmacao: senha });
    form.redefinirSenha();
    http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    const envio = http.expectOne(base + 'redefinir-senha');
    canal.onmessage({ data: 'troca' });
    expect(envio.cancelled).toBe(false);
    envio.flush(null, { status: 204, statusText: 'No Content' });
    expect(form.solicitacaoConfirmada).toBe(true);
    expect(router.url).toBe('/redefinir-senha');
    http.expectNone(base + 'me');
  });
});
