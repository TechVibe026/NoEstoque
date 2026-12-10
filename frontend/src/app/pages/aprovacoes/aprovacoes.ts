import { Component, computed, signal } from '@angular/core';

import { Perfil } from '../../core/auth/auth.models';

import {
  AcaoAprovacao,
  DadosDecisao,
  SolicitacaoAprovacao,
} from '../../core/estoque/aprovacao.models';

import {
  FiltroAprovacao,
  filtrarSolicitacoes,
  foiAutoaprovada,
  nomeEstadoAprovacao,
  nomeTipoSolicitacao,
  nomeProdutoSolicitacao,
  skuProdutoSolicitacao,
  podeDecidirSolicitacao,
  validarDecisao,
} from '../../core/estoque/aprovacao.utils';

import {
  criarAprovacoesDemo,
} from '../../core/estoque/aprovacoes-demo';

import { Feedback } from '../../shared/feedback/feedback';

@Component({
  selector: 'app-aprovacoes',
  imports: [Feedback],
  templateUrl: './aprovacoes.html',
  styleUrl: './aprovacoes.scss',
})
export class Aprovacoes {
  private readonly solicitacoes = criarAprovacoesDemo();

  // Perfil exclusivamente demonstrativo.
  // Substituir pela sessão autenticada durante a integração.
  private readonly perfilDemo: Perfil = 'dono';

  readonly filtro = signal<FiltroAprovacao>('pendente');
  readonly termoBusca = signal('');
  readonly solicitacaoId = signal('');

  readonly acao = signal<AcaoAprovacao | null>(null);
  readonly justificativa = signal('');
  readonly revisao = signal<DadosDecisao | null>(null);

  readonly erroFormulario = signal('');
  readonly carregando = signal(false);

  readonly nomeEstado = nomeEstadoAprovacao;
  readonly nomeTipo = nomeTipoSolicitacao;
  readonly nomeProduto = nomeProdutoSolicitacao;
  readonly skuProduto = skuProdutoSolicitacao;
  readonly autoaprovada = foiAutoaprovada;

  readonly resumo = computed(() => ({
    total: this.solicitacoes.length,

    pendentes: this.solicitacoes.filter(
      (item) => item.estado === 'pendente',
    ).length,

    aprovadas: this.solicitacoes.filter(
      (item) => item.estado === 'aprovada',
    ).length,

    rejeitadas: this.solicitacoes.filter(
      (item) => item.estado === 'rejeitada',
    ).length,
  }));

  readonly solicitacoesFiltradas = computed(() =>
    filtrarSolicitacoes(
      this.solicitacoes,
      this.filtro(),
      this.termoBusca(),
    ),
  );

  readonly solicitacaoSelecionada = computed(() =>
    this.solicitacoesFiltradas().find(
      (item) => item.id === this.solicitacaoId(),
    ),
  );

  readonly podeDecidir = computed(() => {
    const solicitacao = this.solicitacaoSelecionada();

    return (
      !!solicitacao &&
      podeDecidirSolicitacao(
        solicitacao,
        this.perfilDemo,
      )
    );
  });

  readonly formularioBloqueado = computed(
    () => this.carregando() || this.revisao() !== null,
  );

  alterarFiltro(filtro: FiltroAprovacao): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.filtro.set(filtro);
    this.verificarSelecao();
  }

  alterarBusca(valor: string): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.termoBusca.set(valor);
    this.verificarSelecao();
  }

  selecionarSolicitacao(
    solicitacao: SolicitacaoAprovacao,
  ): void {
    if (this.formularioBloqueado()) {
      return;
    }

    const registro = this.solicitacoesFiltradas().find(
      (item) => item.id === solicitacao.id,
    );

    if (!registro) {
      return;
    }

    if (this.solicitacaoId() === registro.id) {
      return;
    }

    this.solicitacaoId.set(registro.id);
    this.limparDecisao();
  }

  fecharDetalhes(): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.solicitacaoId.set('');
    this.limparDecisao();
  }

  iniciarDecisao(acao: AcaoAprovacao): void {
    if (
      this.formularioBloqueado() ||
      !this.podeDecidir()
    ) {
      return;
    }

    if (acao !== 'aprovar' && acao !== 'rejeitar') {
      return;
    }

    this.acao.set(acao);
    this.justificativa.set('');
    this.erroFormulario.set('');
  }

  alterarJustificativa(valor: string): void {
    if (
      this.formularioBloqueado() ||
      !this.acao()
    ) {
      return;
    }

    this.justificativa.set(valor);
    this.erroFormulario.set('');
  }

  revisarDecisao(): void {
    if (this.formularioBloqueado()) {
      return;
    }

    this.erroFormulario.set('');

    const solicitacao = this.solicitacaoSelecionada();
    const acao = this.acao();

    if (!solicitacao || !acao) {
      this.erroFormulario.set(
        'Selecione uma solicitação e uma ação válida.',
      );

      return;
    }

    const dados: DadosDecisao = {
      solicitacaoId: solicitacao.id,
      acao,
      justificativa: this.justificativa().trim(),
    };

    const erro = validarDecisao(
      dados,
      solicitacao,
      this.perfilDemo,
    );

    if (erro) {
      this.erroFormulario.set(erro);
      return;
    }

    this.revisao.set({ ...dados });
  }

  confirmarDecisao(): void {
    const revisao = this.revisao();

    if (this.carregando() || !revisao) {
      return;
    }

    const erro = validarDecisao(
      revisao,
      this.solicitacaoSelecionada(),
      this.perfilDemo,
    );

    if (erro) {
      this.erroFormulario.set(erro);
      return;
    }

    this.erroFormulario.set(
      'O serviço de aprovações ainda não está disponível. ' +
      'Nenhuma decisão ou movimentação de estoque foi registrada.',
    );
  }

  voltarRevisao(): void {
    if (this.carregando()) {
      return;
    }

    this.revisao.set(null);
    this.erroFormulario.set('');
  }

  cancelarDecisao(): void {
    if (this.carregando()) {
      return;
    }

    this.limparDecisao();
  }

  nomePerfil(perfil: Perfil): string {
    switch (perfil) {
      case 'dono':
        return 'Dono';

      case 'gerente':
        return 'Gerente';

      case 'funcionario':
        return 'Funcionário';
    }
  }

  formatarData(valor: string): string {
    const data = new Date(valor);

    if (!Number.isFinite(data.getTime())) {
      return 'Data indisponível';
    }

    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(data);
  }

  formatarQuantidade(
    quantidade: number,
    exibirSinal = false,
  ): string {
    const formatado = new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 3,
    }).format(quantidade);

    return exibirSinal && quantidade > 0
      ? `+${formatado}`
      : formatado;
  }

  quantidadeSolicitacao(
    solicitacao: SolicitacaoAprovacao,
  ): string {
    const conteudo = solicitacao.conteudo;

    if (conteudo.tipo === 'ajuste_contagem') {
      const previa = conteudo.conferencia;

      return (
        this.formatarQuantidade(previa.divergencia, true) +
        ' ' +
        previa.unidade
      );
    }

    const previa = conteudo.ocorrencia;

    return (
      this.formatarQuantidade(previa.quantidade) +
      ' ' +
      previa.unidade
    );
  }

  private verificarSelecao(): void {
    const selecionada = this.solicitacoesFiltradas().some(
      (item) => item.id === this.solicitacaoId(),
    );

    if (!selecionada) {
      this.solicitacaoId.set('');
      this.limparDecisao();
    }
  }

  private limparDecisao(): void {
    this.acao.set(null);
    this.justificativa.set('');
    this.revisao.set(null);
    this.erroFormulario.set('');
  }
}
