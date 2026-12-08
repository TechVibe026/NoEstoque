import { Sessao } from './auth.models';

export function sessaoEstaValida(
  sessao: Sessao | null,
  agora: number = Date.now(),
): boolean {
  return (
    sessao !== null &&
    Number.isFinite(sessao.expiraEm) &&
    sessao.expiraEm > agora
  );
}