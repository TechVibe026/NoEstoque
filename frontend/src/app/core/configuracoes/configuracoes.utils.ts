import { Perfil } from '../auth/auth.models';
import { podeAcessar } from '../auth/permissions';

import {
  DadosEdicaoEmpresa,
  LIMITES_CONFIGURACOES,
} from './configuracoes.models';

export function podeGerenciarConfiguracoes(
  perfil: Perfil,
): boolean {
  return podeAcessar(perfil, 'personalizacao');
}

export function normalizarNomeEmpresa(
  nome: string,
): string {
  return nome.trim().replace(/\s+/g, ' ');
}

export function validarNomeEmpresa(
  nome: string,
): string | null {
  const nomeNormalizado = normalizarNomeEmpresa(nome);

  if (!nomeNormalizado) {
    return 'Informe o nome da empresa.';
  }

  if (
    nomeNormalizado.length >
    LIMITES_CONFIGURACOES.nomeMaximo
  ) {
    return 'O nome da empresa deve ter até 120 caracteres.';
  }

  return null;
}

export function validarLogotipo(
  arquivo: File,
): string | null {
  const formatoPermitido =
    LIMITES_CONFIGURACOES.formatosLogotipo.some(
      (formato) => formato === arquivo.type,
    );

  if (!formatoPermitido) {
    return 'Selecione uma imagem PNG, JPEG ou WebP.';
  }

  if (arquivo.size === 0) {
    return 'O arquivo selecionado está vazio.';
  }

  if (
    arquivo.size >
    LIMITES_CONFIGURACOES.logotipoMaximoBytes
  ) {
    return 'O logotipo deve ter no máximo 2 MB.';
  }

  return null;
}

export function validarConfiguracoes(
  dados: DadosEdicaoEmpresa,
  perfil: Perfil,
): string | null {
  if (!podeGerenciarConfiguracoes(perfil)) {
    return 'Você não possui permissão para alterar as configurações.';
  }

  const erroNome = validarNomeEmpresa(dados.nome);

  if (erroNome) {
    return erroNome;
  }

  if (dados.logotipo && dados.removerLogotipo) {
    return 'Selecione um novo logotipo ou restaure o padrão.';
  }

  if (dados.logotipo) {
    return validarLogotipo(dados.logotipo);
  }

  return null;
}