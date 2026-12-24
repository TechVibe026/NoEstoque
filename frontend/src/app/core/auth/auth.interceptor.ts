import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, tap, throwError } from 'rxjs';
import { AuthService, FalhaCsrf, OperacaoSuperada } from './auth.service';

interface Csrf {
  nomeCabecalho: string;
  token: string;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/v1/')) return next(req);

  const auth = inject(AuthService);
  const atual = auth.geracao;
  const pedido = req.clone({ withCredentials: true, timeout: req.timeout || 25000 });
  const enviar = (headers: Record<string, string>) => {
    if (atual !== auth.geracao) throw new OperacaoSuperada();
    return next(pedido.clone({ setHeaders: headers }));
  };

  const leitura = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const resposta = leitura ? enviar({}) : inject(HttpClient).get<Csrf>('/api/v1/auth/csrf').pipe(
    // Só erros da preparação recebem esta marca. Nenhuma escrita é repetida.
    catchError((erro: unknown) => throwError(() =>
      new FalhaCsrf(erro instanceof HttpErrorResponse ? erro.status : 0))),
    switchMap((csrf) => {
      if (csrf?.nomeCabecalho !== 'X-CSRF-TOKEN' ||
          typeof csrf.token !== 'string' || !csrf.token.trim()) throw new FalhaCsrf(0);
      return enviar({ [csrf.nomeCabecalho]: csrf.token });
    }),
  );

  if (req.url.startsWith('/api/v1/auth/')) return resposta;
  return resposta.pipe(tap({
    error: (erro: unknown) => {
      if (atual !== auth.geracao) return;
      if (!(erro instanceof HttpErrorResponse || erro instanceof FalhaCsrf)) return;
      if (erro.status === 401) auth.expirar();
      // O contrato não distingue CSRF de autorização. Preservar o formulário.
      if (erro.status === 403) auth.recusa.set(true);
    },
  }));
};
