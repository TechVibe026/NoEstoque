import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { authInterceptor } from './auth.interceptor';
import { AuthService, OperacaoSuperada } from './auth.service';

describe('Contrato HTTP da autenticação', () => {
  const base = '/api/v1/auth/';
  const sessao = () => ({
    usuarioId: 'u', empresaId: 'e', membroId: 'm',
    perfil: 'funcionario', expiraEm: Date.now() + 60000,
  });
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
    ] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    http.verify();
  });

  function escrita(path: string, token: string) {
    const csrf = http.expectOne(base + 'csrf');
    expect(csrf.request.method).toBe('GET');
    expect(csrf.request.withCredentials).toBe(true);
    csrf.flush({ nomeCabecalho: 'X-CSRF-TOKEN', token });
    const req = http.expectOne(base + path);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.get('X-CSRF-TOKEN')).toBe(token);
    return req;
  }

  it('busca novo CSRF após login e mantém a sessão até confirmar a saída', async () => {
    const dados = { email: 'teste@example.org', senha: 'apenas-teste' };
    const login = firstValueFrom(auth.entrar(dados));
    const req = escrita('login', 'primeiro');
    expect(req.request.body).toEqual(dados);
    const resposta = sessao();
    req.flush(resposta);
    expect(await login).toEqual(resposta);
    const negada = firstValueFrom(auth.sair());
    escrita('logout', 'segundo').flush(null, { status: 403, statusText: 'Forbidden' });
    await expect(negada).rejects.toMatchObject({ status: 403 });
    expect(auth.sessao()).toEqual(resposta);
    const saida = firstValueFrom(auth.sair());
    escrita('logout', 'terceiro').flush(null, { status: 204, statusText: 'No Content' });
    await saida;
    expect(auth.sessao()).toBeNull();
  });

  it('restaura a sessão e limpa no 401', async () => {
    const consulta = firstValueFrom(auth.consultarSessao());
    const me = http.expectOne(base + 'me');
    expect(me.request.withCredentials).toBe(true);
    me.flush(sessao());
    expect(await consulta).toEqual(auth.sessao());
    const nova = firstValueFrom(auth.consultarSessao());
    http.expectOne(base + 'me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(nova).rejects.toMatchObject({ status: 401 });
    expect(auth.sessao()).toBeNull();
  });

  it('bloqueia no prazo sem polling e aceita a renovação confirmada em nova consulta', () => {
    vi.useFakeTimers();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    vi.advanceTimersByTime(60001);
    expect(auth.sessao()).toBeNull();
    expect(navegar).not.toHaveBeenCalled();
    expect(auth.situacao()).toBe('prazo');
    http.expectNone(base + 'me');
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    expect(auth.situacao()).toBe('autenticada');
  });

  it('recusa perfil desconhecido e falha de rede', async () => {
    const consulta = firstValueFrom(auth.consultarSessao());
    http.expectOne(base + 'me').flush({ ...sessao(), perfil: 'outro' });
    await expect(consulta).rejects.toThrow();
    const nova = firstValueFrom(auth.consultarSessao());
    http.expectOne(base + 'me').error(new ProgressEvent('error'));
    await expect(nova).rejects.toMatchObject({ status: 0 });
    expect(auth.sessao()).toBeNull();
  });

  it('não envia POST quando o cabeçalho CSRF é inesperado', async () => {
    const pedido = firstValueFrom(auth.recuperarSenha('teste@example.org'));
    http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'Outro', token: 'valor' });
    await expect(pedido).rejects.toThrow();
    http.expectNone(base + 'recuperar-senha');
  });

  it('preserva a sessão no 403 de uma área e redireciona ao login no 401', async () => {
    const router = TestBed.inject(Router);
    const negado = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const login = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const cliente = TestBed.inject(HttpClient);
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    const url = '/api/v1/organizations/e';
    const proibido = firstValueFrom(cliente.get(url));
    http.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });
    await expect(proibido).rejects.toMatchObject({ status: 403 });
    expect(negado).not.toHaveBeenCalled();
    expect(auth.recusa()).toBe(true);
    auth.recusa.set(false);
    const alteracao = firstValueFrom(cliente.post(url, {}));
    http.expectOne(base + 'csrf').flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    http.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });
    await expect(alteracao).rejects.toMatchObject({ status: 403 });
    expect(negado).not.toHaveBeenCalled();
    expect(auth.recusa()).toBe(true);
    http.expectNone(url);
    expect(auth.sessao()).not.toBeNull();
    const expirado = firstValueFrom(cliente.get(url));
    http.expectOne(url).flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(expirado).rejects.toMatchObject({ status: 401 });
    expect(login).toHaveBeenCalledWith(['/login'], expect.objectContaining({ replaceUrl: true }));
    expect(auth.sessao()).toBeNull();
  });

  it('compartilha consultas simultâneas sem guardar a resposta para sempre', async () => {
    const primeira = firstValueFrom(auth.consultarSessao());
    const segunda = firstValueFrom(auth.consultarSessao());
    http.expectOne(base + 'me').flush(sessao());
    expect(await primeira).toEqual(await segunda);
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
  });

  it.each(['logout', 'redefinir-senha'])('descarta /me antigo após %s', async (acao) => {
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    const consulta = firstValueFrom(auth.consultarSessao());
    const antiga = http.expectOne(base + 'me');
    const operacao = firstValueFrom(acao === 'logout' ? auth.sair() : auth.redefinirSenha('a'.repeat(43), 's'.repeat(12)));
    escrita(acao, 'teste').flush(null, { status: 204, statusText: 'No Content' });
    await operacao;
    antiga.flush(sessao());
    await expect(consulta).rejects.toBeInstanceOf(OperacaoSuperada);
    expect(auth.sessao()).toBeNull();
  });

  it.each([200, 401])('ignora resposta %i anterior ao novo login', async (status) => {
    const consulta = firstValueFrom(auth.consultarSessao());
    const antiga = http.expectOne(base + 'me');
    const entrada = firstValueFrom(auth.entrar({ email: 'teste@example.org', senha: 'teste' }));
    escrita('login', 'teste').flush({ ...sessao(), usuarioId: 'novo' });
    await entrada;
    antiga.flush(sessao(), { status, statusText: 'Anterior' });
    await expect(consulta).rejects.toBeInstanceOf(OperacaoSuperada);
    expect(auth.sessao()?.usuarioId).toBe('novo');
  });

  it('bloqueia uma segunda escrita durante a rotação da sessão', async () => {
    const pedido = firstValueFrom(auth.entrar({ email: 'teste@example.org', senha: 'teste' }));
    await expect(firstValueFrom(auth.recuperarSenha('teste@example.org'))).rejects.toBeInstanceOf(OperacaoSuperada);
    escrita('login', 'teste').flush(sessao());
    await pedido;
  });

  it('oculta a sessão em saída incerta e reconcilia sem repetir logout', async () => {
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    const pedido = firstValueFrom(auth.sair());
    escrita('logout', 'teste').error(new ProgressEvent('timeout'));
    await expect(pedido).rejects.toMatchObject({ status: 0 });
    expect(auth.situacao()).toBe('saida-incerta');
    expect(auth.sessao()).toBeNull();
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    expect(auth.sessao()).not.toBeNull();
    http.expectNone(base + 'logout');
  });

  it('revalida o cookie revogado após redefinição antes de outro login', async () => {
    const troca = firstValueFrom(auth.redefinirSenha('a'.repeat(43), 's'.repeat(12)));
    escrita('redefinir-senha', 'teste').flush(null, { status: 204, statusText: 'No Content' });
    await troca;
    expect(auth.situacao()).toBe('desconhecida');
    const consulta = firstValueFrom(auth.consultarSessao());
    http.expectOne(base + 'me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(consulta).rejects.toMatchObject({ status: 401 });
    const login = firstValueFrom(auth.entrar({ email: 'teste@example.org', senha: 's'.repeat(12) }));
    escrita('login', 'novo').flush(sessao());
    expect(await login).toEqual(auth.sessao());
  });

  it('não aceita uma consulta iniciada antes de suspender a aba', async () => {
    auth.consultarSessao().subscribe();
    http.expectOne(base + 'me').flush(sessao());
    const pedido = firstValueFrom(auth.consultarSessao());
    const antiga = http.expectOne(base + 'me');
    auth.suspender();
    antiga.flush(sessao());
    await expect(pedido).rejects.toBeInstanceOf(OperacaoSuperada);
    expect(auth.situacao()).toBe('retomada');
    expect(auth.sessao()).toBeNull();
  });

  it('não envia o POST se a sessão mudar durante a obtenção de CSRF', async () => {
    const pedido = firstValueFrom(auth.entrar({ email: 'teste@example.org', senha: 'teste' }));
    const csrf = http.expectOne(base + 'csrf');
    auth.encerrarSessao();
    csrf.flush({ nomeCabecalho: 'X-CSRF-TOKEN', token: 'teste' });
    await expect(pedido).rejects.toBeInstanceOf(OperacaoSuperada);
    http.expectNone(base + 'login');
  });

  it('não adiciona credenciais nem CSRF fora da API', () => {
    const url = 'https://example.org/';
    TestBed.inject(HttpClient).post(url, {}).subscribe();
    const req = http.expectOne(url);
    expect(req.request.withCredentials).toBe(false);
    expect(req.request.headers.has('X-CSRF-TOKEN')).toBe(false);
    req.flush({});
  });
});

describe('Eventos entre abas', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['saida', 'redefinicao', 'troca'])('oculta a área privada ao receber %s', async (data) => {
    const canal = { onmessage: (_e: { data: string }) => {}, close: vi.fn(), postMessage: vi.fn() };
    vi.stubGlobal('BroadcastChannel', class { constructor() { return canal; } });
    TestBed.configureTestingModule({ providers: [
      provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(),
    ] });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const http = TestBed.inject(HttpTestingController);
    const auth = TestBed.inject(AuthService);
    auth.consultarSessao().subscribe();
    http.expectOne('/api/v1/auth/me').flush({
      usuarioId: 'u', empresaId: 'e', membroId: 'm', perfil: 'dono', expiraEm: Date.now() + 60000,
    });
    const consulta = firstValueFrom(auth.consultarSessao());
    const anterior = http.expectOne('/api/v1/auth/me');
    canal.onmessage({ data });
    expect(auth.sessao()).toBeNull();
    expect(navegar).toHaveBeenCalledWith('/login', { replaceUrl: true, onSameUrlNavigation: 'reload' });
    expect(canal.postMessage).not.toHaveBeenCalled();
    anterior.flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(consulta).rejects.toBeInstanceOf(OperacaoSuperada);
    http.verify();
  });
});
