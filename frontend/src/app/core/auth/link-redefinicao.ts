let pendente = '';

export function capturarLink(): void {
  const fragmento = location.hash;
  history.replaceState(history.state, '', '/redefinir-senha');
  pendente = /^#token=([A-Za-z0-9_-]{43})$/.exec(fragmento)?.[1] ?? '';
}

export function consumirLink(): string {
  const token = pendente;
  pendente = '';
  return token;
}
