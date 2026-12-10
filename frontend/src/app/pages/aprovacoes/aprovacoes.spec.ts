 import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { Aprovacoes } from './aprovacoes';

describe('Aprovacoes', () => {
  let fixture: ComponentFixture<Aprovacoes>;
  let component: Aprovacoes;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Aprovacoes],
    }).compileComponents();

    fixture = TestBed.createComponent(Aprovacoes);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function obterBotao(texto: string): HTMLButtonElement {
    const elemento: HTMLElement = fixture.nativeElement;

    const botoes = Array.from(
      elemento.querySelectorAll<HTMLButtonElement>('button'),
    );

    const botao = botoes.find(
      (item) => item.textContent?.trim() === texto,
    );

    if (!botao) {
      throw new Error(`Botão não encontrado: ${texto}`);
    }

    return botao;
  }

  function selecionarSolicitacao(id: string): void {
    component.alterarFiltro('todas');
    component.alterarBusca('');

    const solicitacao = component.solicitacoesFiltradas()
      .find((item) => item.id === id);

    if (!solicitacao) {
      throw new Error(`Solicitação não encontrada: ${id}`);
    }

    component.selecionarSolicitacao(solicitacao);

    fixture.detectChanges();
  }

  function prepararDecisao(
    acao: 'aprovar' | 'rejeitar',
    justificativa = '',
  ): void {
    selecionarSolicitacao('SOL-DEMO-001');

    component.iniciarDecisao(acao);
    component.alterarJustificativa(justificativa);

    fixture.detectChanges();
  }

  function enviarFormularioDecisao(): void {
    const formulario = fixture.nativeElement.querySelector(
      '.formulario-decisao',
    ) as HTMLFormElement | null;

    if (!formulario) {
      throw new Error('Formulário de decisão não encontrado.');
    }

    formulario.dispatchEvent(
      new Event('submit', {
        bubbles: true,
        cancelable: true,
      }),
    );

    fixture.detectChanges();
  }

  describe('Estado inicial e navegação', () => {
    it('deve iniciar com solicitações pendentes', () => {
      expect(component.filtro()).toBe('pendente');

      expect(component.solicitacoesFiltradas())
        .toHaveLength(3);

      expect(component.solicitacaoSelecionada())
        .toBeUndefined();

      expect(component.revisao()).toBeNull();
    });

    it('deve apresentar os indicadores demonstrativos', () => {
      expect(component.resumo()).toEqual({
        total: 6,
        pendentes: 3,
        aprovadas: 2,
        rejeitadas: 1,
      });

      const elemento: HTMLElement = fixture.nativeElement;

      const indicadores = Array.from(
        elemento.querySelectorAll('.indicador > strong'),
      ).map((item) => item.textContent?.trim());

      expect(indicadores).toEqual(['3', '2', '1']);
    });

    it('deve apresentar estado vazio quando não houver seleção', () => {
      expect(fixture.nativeElement.textContent)
        .toContain('Nenhuma solicitação selecionada');
    });

    it('deve alterar o filtro através da interface', () => {
      obterBotao('Aprovadas').click();

      fixture.detectChanges();

      expect(component.filtro()).toBe('aprovada');

      expect(component.solicitacoesFiltradas())
        .toHaveLength(2);

      expect(
        fixture.nativeElement.querySelectorAll(
          '.solicitacao-item',
        ),
      ).toHaveLength(2);
    });

    it('deve pesquisar solicitações através do campo de busca', () => {
      const campo = fixture.nativeElement.querySelector(
        '#aprovacoes-busca',
      ) as HTMLInputElement;

      campo.value = 'CAF-003';

      campo.dispatchEvent(
        new Event('input', { bubbles: true }),
      );

      fixture.detectChanges();

      expect(component.solicitacoesFiltradas())
        .toHaveLength(1);

      expect(
        component.solicitacoesFiltradas()[0].id,
      ).toBe('SOL-DEMO-002');
    });

    it('deve apresentar lista vazia e permitir limpar filtros', () => {
      component.alterarBusca('produto-inexistente');

      fixture.detectChanges();

      expect(fixture.nativeElement.textContent)
        .toContain('Nenhuma solicitação encontrada');

      obterBotao('Limpar filtros').click();

      fixture.detectChanges();

      expect(component.termoBusca()).toBe('');
      expect(component.filtro()).toBe('todas');

      expect(component.solicitacoesFiltradas())
        .toHaveLength(6);
    });

    it('deve remover a seleção quando ela não corresponde ao filtro', () => {
      selecionarSolicitacao('SOL-DEMO-001');

      component.iniciarDecisao('aprovar');
      component.alterarJustificativa('Justificativa anterior.');

      component.alterarFiltro('aprovada');

      expect(component.solicitacaoSelecionada())
        .toBeUndefined();

      expect(component.acao()).toBeNull();
      expect(component.justificativa()).toBe('');
    });
  });

  describe('Detalhamento e rastreabilidade', () => {
    it('deve abrir os detalhes ao selecionar uma solicitação na lista', () => {
      const item = fixture.nativeElement.querySelector(
        '.solicitacao-item',
      ) as HTMLButtonElement;

      item.click();

      fixture.detectChanges();

      expect(component.solicitacaoSelecionada()?.id)
        .toBe('SOL-DEMO-001');

      const detalhes = fixture.nativeElement.querySelector(
        '.painel-detalhes',
      ) as HTMLElement;

      expect(detalhes.textContent)
        .toContain('Arroz 5kg');

      expect(detalhes.textContent)
        .toContain('Marcos Oliveira');

      expect(detalhes.textContent)
        .toContain('Aguardando decisão');
    });

    it('deve apresentar a divergência original da conferência', () => {
      selecionarSolicitacao('SOL-DEMO-001');

      const resumo = fixture.nativeElement.querySelector(
        '.resumo-quantidades',
      ) as HTMLElement;

      const valores = Array.from(
        resumo.querySelectorAll('strong'),
      ).map((item) =>
        item.textContent?.replace(/\s+/g, ' ').trim(),
      );

      expect(valores).toEqual([
        '12 UN',
        '10 UN',
        '-2 UN',
      ]);
    });

    it('deve apresentar os detalhes específicos de uma perda', () => {
      selecionarSolicitacao('SOL-DEMO-002');

      const detalhes = fixture.nativeElement.querySelector(
        '.painel-detalhes',
      ) as HTMLElement;

      expect(detalhes.textContent)
        .toContain('Informações da ocorrência');

      expect(detalhes.textContent)
        .toContain('Quantidade afetada');

      expect(detalhes.textContent)
        .toContain('Três unidades foram perdidas');
    });

    it('deve destacar autoaprovação e movimentação vinculada', () => {
      selecionarSolicitacao('SOL-DEMO-004');

      const destaque = fixture.nativeElement.querySelector(
        '.aviso-autoaprovacao',
      ) as HTMLElement;

      expect(destaque.textContent)
        .toContain('Registrado e aprovado pela mesma pessoa');

      expect(fixture.nativeElement.textContent)
        .toContain('MOV-DEMO-001');

      const eventos = fixture.nativeElement.querySelectorAll(
        '.linha-tempo .evento',
      );

      expect(eventos).toHaveLength(2);

      expect(eventos[0].textContent)
        .toContain('Carlos Mendes');

      expect(eventos[1].textContent)
        .toContain('Carlos Mendes');
    });

    it('deve apresentar a justificativa de uma rejeição encerrada', () => {
      selecionarSolicitacao('SOL-DEMO-006');

      expect(fixture.nativeElement.textContent)
        .toContain(
          'Nova contagem necessária antes de confirmar a divergência.',
        );

      expect(fixture.nativeElement.textContent)
        .toContain('A rejeição não gera movimentação');

      expect(
        fixture.nativeElement.querySelector('.secao-decisao'),
      ).toBeNull();
    });

    it('deve fechar detalhes e limpar dados da decisão', () => {
      prepararDecisao('aprovar', 'Justificativa temporária.');

      obterBotao('Fechar').click();

      fixture.detectChanges();

      expect(component.solicitacaoSelecionada())
        .toBeUndefined();

      expect(component.acao()).toBeNull();
      expect(component.justificativa()).toBe('');
      expect(component.erroFormulario()).toBe('');
    });
  });

  describe('Preparação e revisão das decisões', () => {
    it('deve disponibilizar ações somente para registros pendentes', () => {
      selecionarSolicitacao('SOL-DEMO-001');

      expect(component.podeDecidir()).toBe(true);

      expect(obterBotao('Aprovar')).toBeTruthy();
      expect(obterBotao('Rejeitar')).toBeTruthy();

      selecionarSolicitacao('SOL-DEMO-005');

      expect(component.podeDecidir()).toBe(false);

      expect(
        fixture.nativeElement.querySelector('.secao-decisao'),
      ).toBeNull();

      component.iniciarDecisao('aprovar');

      expect(component.acao()).toBeNull();
    });

    it('deve preparar aprovação através do botão da interface', () => {
      selecionarSolicitacao('SOL-DEMO-001');

      obterBotao('Aprovar').click();

      fixture.detectChanges();

      expect(component.acao()).toBe('aprovar');

      const campo = fixture.nativeElement.querySelector(
        '#aprovacoes-justificativa',
      ) as HTMLTextAreaElement;

      expect(campo.required).toBe(false);
    });

    it('deve impedir revisão de rejeição sem justificativa', () => {
      prepararDecisao('rejeitar');

      enviarFormularioDecisao();

      expect(component.revisao()).toBeNull();

      const alerta = fixture.nativeElement.querySelector(
        '[role="alert"]',
      ) as HTMLElement;

      expect(alerta.textContent)
        .toContain('motivo da rejeição');
    });

    it('deve preparar revisão de rejeição justificada', () => {
      prepararDecisao('rejeitar');

      const campo = fixture.nativeElement.querySelector(
        '#aprovacoes-justificativa',
      ) as HTMLTextAreaElement;

      expect(campo.required).toBe(true);

      campo.value = 'Realizar nova conferência.';

      campo.dispatchEvent(
        new Event('input', { bubbles: true }),
      );

      enviarFormularioDecisao();

      expect(component.revisao()).toEqual({
        solicitacaoId: 'SOL-DEMO-001',
        acao: 'rejeitar',
        justificativa: 'Realizar nova conferência.',
      });

      expect(obterBotao('Confirmar rejeição'))
        .toBeTruthy();
    });

    it('deve preparar revisão de aprovação sem justificativa adicional', () => {
      prepararDecisao('aprovar');

      enviarFormularioDecisao();

      expect(component.revisao()).toEqual({
        solicitacaoId: 'SOL-DEMO-001',
        acao: 'aprovar',
        justificativa: '',
      });

      expect(obterBotao('Confirmar aprovação'))
        .toBeTruthy();
    });

    it('deve preservar o preenchimento ao voltar da revisão', () => {
      prepararDecisao(
        'rejeitar',
        'Necessária nova contagem.',
      );

      enviarFormularioDecisao();

      obterBotao('Voltar e editar').click();

      fixture.detectChanges();

      expect(component.revisao()).toBeNull();
      expect(component.acao()).toBe('rejeitar');

      const campo = fixture.nativeElement.querySelector(
        '#aprovacoes-justificativa',
      ) as HTMLTextAreaElement;

      expect(campo.value)
        .toBe('Necessária nova contagem.');
    });

    it('deve cancelar a decisão sem fechar a solicitação', () => {
      prepararDecisao(
        'aprovar',
        'Justificativa temporária.',
      );

      obterBotao('Cancelar').click();

      fixture.detectChanges();

      expect(component.acao()).toBeNull();
      expect(component.justificativa()).toBe('');
      expect(component.revisao()).toBeNull();

      expect(component.solicitacaoSelecionada()?.id)
        .toBe('SOL-DEMO-001');

      expect(component.solicitacaoSelecionada()?.estado)
        .toBe('pendente');
    });

    it('deve bloquear mudanças de seleção e preenchimento durante revisão', () => {
      prepararDecisao(
        'rejeitar',
        'Justificativa original.',
      );

      enviarFormularioDecisao();

      const revisaoOriginal = component.revisao();

      const outraSolicitacao = component.solicitacoesFiltradas()
        .find((item) => item.id === 'SOL-DEMO-002');

      if (!outraSolicitacao) {
        throw new Error('Solicitação de teste não encontrada.');
      }

      component.alterarFiltro('aprovada');
      component.alterarBusca('Café');
      component.selecionarSolicitacao(outraSolicitacao);
      component.fecharDetalhes();
      component.iniciarDecisao('aprovar');
      component.alterarJustificativa('Outro motivo.');

      expect(component.filtro()).toBe('todas');
      expect(component.termoBusca()).toBe('');

      expect(component.solicitacaoSelecionada()?.id)
        .toBe('SOL-DEMO-001');

      expect(component.revisao()).toEqual(revisaoOriginal);

      expect(component.justificativa())
        .toBe('Justificativa original.');

      const busca = fixture.nativeElement.querySelector(
        '#aprovacoes-busca',
      ) as HTMLInputElement;

      expect(busca.disabled).toBe(true);
      expect(obterBotao('Fechar').disabled).toBe(true);
    });
  });

  describe('Integridade e confirmação', () => {
    it('não deve aprovar uma solicitação sem confirmação do servidor', () => {
      prepararDecisao('aprovar');

      enviarFormularioDecisao();

      const solicitacaoOriginal = structuredClone(
        component.solicitacaoSelecionada(),
      );

      const resumoOriginal = { ...component.resumo() };

      obterBotao('Confirmar aprovação').click();

      fixture.detectChanges();

      expect(component.solicitacaoSelecionada())
        .toEqual(solicitacaoOriginal);

      expect(component.resumo()).toEqual(resumoOriginal);
      expect(component.revisao()).not.toBeNull();

      const alerta = fixture.nativeElement.querySelector(
        '[role="alert"]',
      ) as HTMLElement;

      expect(alerta.textContent)
        .toContain('Nenhuma decisão ou movimentação');
    });

    it('não deve rejeitar uma solicitação sem confirmação do servidor', () => {
      prepararDecisao(
        'rejeitar',
        'Necessária nova conferência.',
      );

      enviarFormularioDecisao();

      obterBotao('Confirmar rejeição').click();

      fixture.detectChanges();

      expect(component.solicitacaoSelecionada()?.estado)
        .toBe('pendente');

      expect(component.solicitacaoSelecionada()?.decisao)
        .toBeNull();

      expect(component.resumo().rejeitadas).toBe(1);

      expect(component.erroFormulario())
        .toContain('não está disponível');

      expect(component.revisao()?.justificativa)
        .toBe('Necessária nova conferência.');
    });

    it('deve bloquear confirmação e cancelamento durante carregamento', () => {
      prepararDecisao('aprovar');

      enviarFormularioDecisao();

      const revisaoOriginal = component.revisao();

      component.carregando.set(true);

      fixture.detectChanges();

      expect(obterBotao('Enviando...').disabled)
        .toBe(true);

      expect(obterBotao('Voltar e editar').disabled)
        .toBe(true);

      component.confirmarDecisao();
      component.voltarRevisao();
      component.cancelarDecisao();

      expect(component.revisao()).toEqual(revisaoOriginal);
      expect(component.erroFormulario()).toBe('');

      expect(component.solicitacaoSelecionada()?.estado)
        .toBe('pendente');
    });

    it('não deve confirmar uma decisão sem revisão prévia', () => {
      prepararDecisao('aprovar');

      component.confirmarDecisao();

      expect(component.revisao()).toBeNull();
      expect(component.erroFormulario()).toBe('');

      expect(component.solicitacaoSelecionada()?.estado)
        .toBe('pendente');
    });
  });
});