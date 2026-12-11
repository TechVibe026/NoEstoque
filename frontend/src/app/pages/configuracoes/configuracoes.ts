import {
  Component,
  computed,
  OnDestroy,
  signal,
} from '@angular/core';

import { Perfil } from '../../core/auth/auth.models';
import { Feedback } from '../../shared/feedback/feedback';

import {
  ConfiguracoesEmpresa,
  DadosEdicaoEmpresa,
  LIMITES_CONFIGURACOES,
} from '../../core/configuracoes/configuracoes.models';

import {
  podeGerenciarConfiguracoes,
  normalizarNomeEmpresa,
  validarConfiguracoes,
  validarLogotipo,
} from '../../core/configuracoes/configuracoes.utils';

@Component({
  selector: 'app-configuracoes',
  imports: [Feedback],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.scss',
})
export class Configuracoes implements OnDestroy {
  private readonly empresa: ConfiguracoesEmpresa = {
    nome: 'Mercado Central',
    logoUrl: null,
  };

  private versaoSelecao = 0;

  readonly limites = LIMITES_CONFIGURACOES;

  readonly perfilDemo = signal<Perfil>('dono');
  readonly nome = signal(this.empresa.nome);
  readonly logotipo = signal<File | null>(null);
  readonly previewUrl = signal<string | null>(null);
  readonly removerLogotipo = signal(false);
  readonly validandoImagem = signal(false);
  readonly erro = signal('');
  readonly aviso = signal('');

  readonly podeEditar = computed(() =>
    podeGerenciarConfiguracoes(this.perfilDemo()),
  );

  readonly possuiAlteracoes = computed(() =>
    normalizarNomeEmpresa(this.nome()) !==
      this.empresa.nome ||
    this.logotipo() !== null ||
    this.removerLogotipo(),
  );

  readonly logoExibido = computed(() =>
    this.removerLogotipo()
      ? null
      : this.previewUrl() ?? this.empresa.logoUrl,
  );

  readonly nomePreview = computed(() =>
    normalizarNomeEmpresa(this.nome()) ||
    'Nome da empresa',
  );

  alterarPerfilDemo(valor: string): void {
    if (
      valor !== 'dono' &&
      valor !== 'gerente' &&
      valor !== 'funcionario'
    ) {
      return;
    }

    this.redefinirFormulario();
    this.perfilDemo.set(valor);
  }

  alterarNome(valor: string): void {
    if (!this.podeEditar()) {
      return;
    }

    this.nome.set(valor);
    this.erro.set('');
    this.aviso.set('');
  }

  async selecionarLogotipo(
    evento: Event,
  ): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];

    input.value = '';

    if (!arquivo || !this.podeEditar()) {
      return;
    }

    const versao = ++this.versaoSelecao;

    this.erro.set('');
    this.aviso.set('');
    this.validandoImagem.set(false);

    const erroArquivo = validarLogotipo(arquivo);

    if (erroArquivo) {
      this.erro.set(erroArquivo);
      return;
    }

    this.validandoImagem.set(true);

    let url: string | null = null;

    try {
      url = URL.createObjectURL(arquivo);

      const imagem = new Image();

      imagem.src = url;

      await imagem.decode();

      if (
        versao !== this.versaoSelecao ||
        !this.podeEditar()
      ) {
        return;
      }

      if (
        imagem.naturalWidth > 4096 ||
        imagem.naturalHeight > 4096 ||
        imagem.naturalWidth === 0 ||
        imagem.naturalHeight === 0
      ) {
        this.erro.set(
          'Utilize uma imagem de até 4096 × 4096 pixels.',
        );

        return;
      }

      this.liberarPreview();
      this.previewUrl.set(url);
      this.logotipo.set(arquivo);
      this.removerLogotipo.set(false);

      url = null;
    } catch {
      if (versao === this.versaoSelecao) {
        this.erro.set(
          'Não foi possível abrir a imagem selecionada.',
        );
      }
    } finally {
      if (url) {
        URL.revokeObjectURL(url);
      }

      if (versao === this.versaoSelecao) {
        this.validandoImagem.set(false);
      }
    }
  }

  restaurarLogotipo(): void {
    if (!this.podeEditar()) {
      return;
    }

    this.versaoSelecao++;
    this.validandoImagem.set(false);

    this.liberarPreview();
    this.logotipo.set(null);

    this.removerLogotipo.set(
      this.empresa.logoUrl !== null,
    );

    this.erro.set('');
    this.aviso.set('');
  }

  salvar(): void {
    if (this.validandoImagem()) {
      return;
    }

    const dados: DadosEdicaoEmpresa = {
      nome: normalizarNomeEmpresa(this.nome()),
      logotipo: this.logotipo(),
      removerLogotipo: this.removerLogotipo(),
    };

    const erro = validarConfiguracoes(
      dados,
      this.perfilDemo(),
    );

    this.erro.set(erro ?? '');
    this.aviso.set('');

    if (erro || !this.possuiAlteracoes()) {
      return;
    }

    this.aviso.set(
      'As configurações foram validadas, mas o serviço ' +
      'ainda não está disponível. Nenhuma alteração ' +
      'foi salva no servidor.',
    );
  }

  cancelar(): void {
    if (!this.podeEditar()) {
      return;
    }

    this.redefinirFormulario();
  }

  private redefinirFormulario(): void {
    this.versaoSelecao++;
    this.validandoImagem.set(false);

    this.liberarPreview();

    this.nome.set(this.empresa.nome);
    this.logotipo.set(null);
    this.removerLogotipo.set(false);
    this.erro.set('');
    this.aviso.set('');
  }

  private liberarPreview(): void {
    const url = this.previewUrl();

    if (url) {
      URL.revokeObjectURL(url);
    }

    this.previewUrl.set(null);
  }

  ngOnDestroy(): void {
    this.versaoSelecao++;
    this.liberarPreview();
  }
}