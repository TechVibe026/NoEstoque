import { Component, computed, signal } from '@angular/core';
import { Perfil } from '../../core/auth/auth.models';
import { podeAcessar } from '../../core/auth/permissions';
import { criarEquipeDemo } from '../../core/equipe/equipe-demo';

import {
  Membro,
  DadosConvite,
  PerfilConvidavel,
  ResponsavelEquipe,
} from '../../core/equipe/equipe.models';

import {
  buscarMembros,
  nomePerfil,
  perfisDisponiveis,
  podeDesativarMembro,
  podeAlterarPerfil,
  validarConvite,
} from '../../core/equipe/equipe.utils';

type OperacaoEquipe =
  | { tipo: 'convite'; dados: DadosConvite }
  | { tipo: 'desativacao'; membro: Membro }
  | {
      tipo: 'perfil';
      membro: Membro;
      novoPerfil: PerfilConvidavel;
    };

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-equipe',
  imports: [Feedback],
  templateUrl: './equipe.html',
  styleUrl: './equipe.scss',
})
export class Equipe {
  private readonly membros = criarEquipeDemo();

  readonly perfilDemo = signal<Perfil>('dono');
  readonly busca = signal('');
  readonly conviteAberto = signal(false);
  readonly email = signal('');
  readonly perfilConvite = signal<PerfilConvidavel>('funcionario');
  readonly revisao = signal<OperacaoEquipe | null>(null);
  readonly erro = signal('');

  readonly nomePerfil = nomePerfil;

  readonly responsavel = computed<ResponsavelEquipe>(() => {
    const membro = this.membros.find(
      (item) => item.perfil === this.perfilDemo() && item.ativo,
    );

    return {
      id: membro?.id ?? '',
      perfil: this.perfilDemo(),
    };
  });

  readonly podeAcessarEquipe = computed(() =>
    podeAcessar(this.perfilDemo(), 'equipe'),
  );

  readonly perfis = computed(() =>
    perfisDisponiveis(this.perfilDemo()),
  );

  readonly membrosFiltrados = computed(() =>
    this.podeAcessarEquipe()
      ? buscarMembros(this.membros, this.busca())
      : [],
  );

  readonly resumo = computed(() => ({
    total: this.membros.length,
    ativos: this.membros.filter((item) => item.ativo).length,
    inativos: this.membros.filter((item) => !item.ativo).length,
  }));

  alterarPerfilDemo(valor: string): void {
    if (
      valor !== 'dono' &&
      valor !== 'gerente' &&
      valor !== 'funcionario'
    ) {
      return;
    }

    this.cancelar();
    this.busca.set('');
    this.perfilDemo.set(valor);
  }

  alterarBusca(valor: string): void {
    if (!this.revisao() && this.podeAcessarEquipe()) {
      this.busca.set(valor);
    }
  }

  abrirConvite(): void {
    if (!this.perfis().length || this.revisao()) {
      return;
    }

    this.cancelar();
    this.conviteAberto.set(true);
  }

  alterarEmail(valor: string): void {
    if (this.conviteAberto() && !this.revisao()) {
      this.email.set(valor);
      this.erro.set('');
    }
  }

  alterarPerfilConvite(valor: string): void {
    if (!this.conviteAberto() || this.revisao()) {
      return;
    }

    const perfil = this.perfis().find(
      (item) => item === valor,
    );

    if (perfil) {
      this.perfilConvite.set(perfil);
      this.erro.set('');
    }
  }

  revisarConvite(): void {
    if (!this.conviteAberto() || this.revisao()) {
      return;
    }

    const dados: DadosConvite = {
      email: this.email().trim().toLowerCase(),
      perfil: this.perfilConvite(),
    };

    const erro = validarConvite(
      dados,
      this.responsavel(),
      this.membros,
    );

    this.erro.set(erro ?? '');

    if (!erro) {
      this.revisao.set({ tipo: 'convite', dados });
    }
  }

  podeDesativar(membro: Membro): boolean {
    return podeDesativarMembro(this.responsavel(), membro);
  }

  perfilAlternativo(membro: Membro): PerfilConvidavel {
    return membro.perfil === 'gerente'
      ? 'funcionario'
      : 'gerente';
  }

  podeAlterar(membro: Membro): boolean {
    return podeAlterarPerfil(
      this.responsavel(),
      membro,
      this.perfilAlternativo(membro),
    );
  }

  revisarDesativacao(id: string): void {
    if (this.revisao()) {
      return;
    }

    const membro = this.membros.find((item) => item.id === id);

    if (!membro || !this.podeDesativar(membro)) {
      return;
    }

    this.cancelar();
    this.revisao.set({ tipo: 'desativacao', membro });
  }

  revisarPerfil(id: string): void {
    if (this.revisao()) {
      return;
    }

    const membro = this.membros.find((item) => item.id === id);

    if (!membro || !this.podeAlterar(membro)) {
      return;
    }

    this.cancelar();

    this.revisao.set({
      tipo: 'perfil',
      membro,
      novoPerfil: this.perfilAlternativo(membro),
    });
  }

  confirmar(): void {
    const operacao = this.revisao();

    if (!operacao) {
      return;
    }

    let permitido = false;

    switch (operacao.tipo) {
      case 'convite':
        permitido = validarConvite(
          operacao.dados,
          this.responsavel(),
          this.membros,
        ) === null;
        break;

      case 'desativacao':
        permitido = this.podeDesativar(operacao.membro);
        break;

      case 'perfil':
        permitido = podeAlterarPerfil(
          this.responsavel(),
          operacao.membro,
          operacao.novoPerfil,
        );
        break;
    }

    if (!permitido) {
      this.erro.set('Operação não autorizada.');
      return;
    }

    this.erro.set(
      'O serviço de equipe ainda não está disponível. ' +
      'Nenhum convite ou acesso foi alterado.',
    );
  }

  voltar(): void {
    this.revisao.set(null);
    this.erro.set('');
  }

  cancelar(): void {
    this.revisao.set(null);
    this.conviteAberto.set(false);
    this.email.set('');
    this.perfilConvite.set('funcionario');
    this.erro.set('');
  }
}
