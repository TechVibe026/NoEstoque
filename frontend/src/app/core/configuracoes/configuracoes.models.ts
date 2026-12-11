export interface ConfiguracoesEmpresa {
  readonly nome: string;
  readonly logoUrl: string | null;
}

export interface DadosEdicaoEmpresa {
  readonly nome: string;
  readonly logotipo: File | null;
  readonly removerLogotipo: boolean;
}

export const LIMITES_CONFIGURACOES = {
  nomeMaximo: 120,
  logotipoMaximoBytes: 2 * 1024 * 1024,
  formatosLogotipo: [
    'image/png',
    'image/jpeg',
    'image/webp',
  ],
} as const;