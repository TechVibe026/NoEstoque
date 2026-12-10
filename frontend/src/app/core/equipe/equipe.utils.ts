import { Perfil } from '../auth/auth.models';
import { podeAcessar } from '../auth/permissions';

import {
  Membro,
  DadosConvite,
  PerfilConvidavel,
  ResponsavelEquipe,
} from './equipe.models';

export function perfisDisponiveis(
  perfil: Perfil,
): readonly PerfilConvidavel[] {
  if (perfil === 'dono') {
    return ['gerente', 'funcionario'];
  }

  if (perfil === 'gerente') {
    return ['funcionario'];
  }

  return [];
}

export function podeGerenciarMembro(
  responsavel: ResponsavelEquipe,
  membro: Membro,
): boolean {
  if (
    !podeAcessar(responsavel.perfil, 'equipe') ||
    responsavel.id === membro.id ||
    membro.perfil === 'dono'
  ) {
    return false;
  }

  return perfisDisponiveis(
    responsavel.perfil,
  ).some((perfil) => perfil === membro.perfil);
}

export function podeDesativarMembro(
  responsavel: ResponsavelEquipe,
  membro: Membro,
): boolean {
  return membro.ativo &&
    podeGerenciarMembro(responsavel, membro);
}

export function podeAlterarPerfil(
  responsavel: ResponsavelEquipe,
  membro: Membro,
  novoPerfil: PerfilConvidavel,
): boolean {
  return (
    responsavel.perfil === 'dono' &&
    membro.ativo &&
    podeGerenciarMembro(responsavel, membro) &&
    perfisDisponiveis(responsavel.perfil).includes(novoPerfil) &&
    membro.perfil !== novoPerfil
  );
}

export function validarConvite(
  dados: DadosConvite,
  responsavel: ResponsavelEquipe,
  membros: readonly Membro[],
): string | null {
  if (
    !perfisDisponiveis(responsavel.perfil)
      .includes(dados.perfil)
  ) {
    return 'Seu perfil não permite este convite.';
  }

  const email = dados.email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Informe um e-mail válido.';
  }

  if (
    membros.some(
      (membro) =>
        membro.email.trim().toLowerCase() === email,
    )
  ) {
    return 'Este e-mail já possui um registro na equipe.';
  }

  return null;
}

export function buscarMembros(
  membros: readonly Membro[],
  busca: string,
): Membro[] {
  const termo = busca.trim().toLowerCase();

  return membros.filter(
    (membro) =>
      membro.nome.toLowerCase().includes(termo) ||
      membro.email.toLowerCase().includes(termo),
  );
}

export function nomePerfil(perfil: Perfil): string {
  switch (perfil) {
    case 'dono':
      return 'Dono';

    case 'gerente':
      return 'Gerente';

    case 'funcionario':
      return 'Funcionário';
  }
}