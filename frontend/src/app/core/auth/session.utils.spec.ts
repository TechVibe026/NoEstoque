import { Sessao } from './auth.models';
import { sessaoEstaValida } from './session.utils';

describe('Validade da sessao', () => {
  const agora = 1000000;

  const sessao: Sessao = {
    empresaId: 'empresa',
    membroId: 'membro',
    usuarioId: 'usuario-teste',
    perfil: 'dono',
    expiraEm: agora + 60000,
  };

  it('aceita sessao dentro da validade', () => {
    expect(sessaoEstaValida(sessao, agora)).toBe(true);
  });

  it('rejeita sessao inexistente', () => {
    expect(sessaoEstaValida(null, agora)).toBe(false);
  });

  it('rejeita sessao expirada', () => {
    expect(
      sessaoEstaValida(
        { ...sessao, expiraEm: agora - 1 },
        agora,
      ),
    ).toBe(false);
  });

  it('rejeita sessao no instante da expiracao', () => {
    expect(
      sessaoEstaValida(
        { ...sessao, expiraEm: agora },
        agora,
      ),
    ).toBe(false);
  });

  it('rejeita validade NaN', () => {
    expect(
      sessaoEstaValida(
        { ...sessao, expiraEm: NaN },
        agora,
      ),
    ).toBe(false);
  });

  it('rejeita validade infinita', () => {
    expect(
      sessaoEstaValida(
        { ...sessao, expiraEm: Infinity },
        agora,
      ),
    ).toBe(false);
  });
});
