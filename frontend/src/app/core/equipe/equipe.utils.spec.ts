import { describe, expect, it } from 'vitest';

import {
  perfisDisponiveis,
  podeGerenciarMembro,
  podeDesativarMembro,
  podeAlterarPerfil,
  validarConvite,
  buscarMembros,
} from './equipe.utils';

import { criarEquipeDemo } from './equipe-demo';
import { ResponsavelEquipe } from './equipe.models';

describe('Regras de equipe', () => {
  const membros = criarEquipeDemo();

  const dono: ResponsavelEquipe = {
    id: 'USR-DEMO-004',
    perfil: 'dono',
  };

  const gerente: ResponsavelEquipe = {
    id: 'USR-DEMO-003',
    perfil: 'gerente',
  };

  const funcionario: ResponsavelEquipe = {
    id: 'USR-DEMO-001',
    perfil: 'funcionario',
  };

  const membroDono = membros[0];
  const membroGerente = membros[1];
  const membroFuncionario = membros[2];
  const membroInativo = membros[4];

  it('permite ao dono convidar gerentes e funcionários', () => {
    expect(perfisDisponiveis('dono'))
      .toEqual(['gerente', 'funcionario']);
  });

  it('limita os convites do gerente a funcionários', () => {
    expect(perfisDisponiveis('gerente'))
      .toEqual(['funcionario']);
  });

  it('impede funcionário de convidar membros', () => {
    expect(perfisDisponiveis('funcionario'))
      .toEqual([]);
  });

  it('protege a conta do dono', () => {
    for (const responsavel of [dono, gerente, funcionario]) {
      expect(
        podeGerenciarMembro(responsavel, membroDono),
      ).toBe(false);
    }
  });

  it('permite ao dono gerenciar gerente', () => {
    expect(
      podeGerenciarMembro(dono, membroGerente),
    ).toBe(true);
  });

  it('impede gerente de gerenciar a própria conta', () => {
    expect(
      podeGerenciarMembro(gerente, membroGerente),
    ).toBe(false);
  });

  it('permite ao gerente desativar funcionário', () => {
    expect(
      podeDesativarMembro(gerente, membroFuncionario),
    ).toBe(true);
  });

  it('impede funcionário de gerenciar outros membros', () => {
    expect(
      podeGerenciarMembro(funcionario, membros[3]),
    ).toBe(false);
  });

  it('impede desativação de membro já inativo', () => {
    expect(
      podeDesativarMembro(dono, membroInativo),
    ).toBe(false);
  });

  it('permite ao dono nomear gerente', () => {
    expect(
      podeAlterarPerfil(dono, membroFuncionario, 'gerente'),
    ).toBe(true);
  });

  it('permite ao dono remover o perfil de gerente', () => {
    expect(
      podeAlterarPerfil(dono, membroGerente, 'funcionario'),
    ).toBe(true);
  });

  it('impede gerente de promover funcionário', () => {
    expect(
      podeAlterarPerfil(gerente, membroFuncionario, 'gerente'),
    ).toBe(false);
  });

  it('impede alterações de perfil em membros inativos', () => {
    expect(
      podeAlterarPerfil(dono, membroInativo, 'gerente'),
    ).toBe(false);
  });

  it('aceita convite válido', () => {
    expect(
      validarConvite(
        {
          email: 'novo@example.com',
          perfil: 'funcionario',
        },
        gerente,
        membros,
      ),
    ).toBeNull();
  });

  it('rejeita e-mail inválido', () => {
    expect(
      validarConvite(
        {
          email: 'email-invalido',
          perfil: 'funcionario',
        },
        dono,
        membros,
      ),
    ).not.toBeNull();
  });

  it('rejeita e-mail duplicado ignorando espaços e caixa', () => {
    expect(
      validarConvite(
        {
          email: ' MARCOS@EXAMPLE.COM ',
          perfil: 'funcionario',
        },
        dono,
        membros,
      ),
    ).not.toBeNull();
  });

  it('impede convite para gerente por outro gerente', () => {
    expect(
      validarConvite(
        {
          email: 'novo@example.com',
          perfil: 'gerente',
        },
        gerente,
        membros,
      ),
    ).not.toBeNull();
  });

  it('impede funcionário de enviar convite', () => {
    expect(
      validarConvite(
        {
          email: 'novo@example.com',
          perfil: 'funcionario',
        },
        funcionario,
        membros,
      ),
    ).not.toBeNull();
  });

  it('permite pesquisar membros por nome e e-mail', () => {
    expect(buscarMembros(membros, ' Marcos '))
      .toEqual([membroFuncionario]);

    expect(
      buscarMembros(membros, 'ana@example.com')
        .map(membro => membro.id),
    ).toEqual(['USR-DEMO-002', 'USR-DEMO-005']);

    expect(buscarMembros(membros, 'carlos@example.com'))
      .toEqual([membroGerente]);

    expect(buscarMembros(membros, 'inexistente'))
      .toEqual([]);
  });
});