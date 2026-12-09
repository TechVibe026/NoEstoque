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

import { Conferencia } from './conferencia';

describe('Conferencia', () => {
  let fixture: ComponentFixture<Conferencia>;
  let component: Conferencia;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Conferencia],
    }).compileComponents();

    fixture = TestBed.createComponent(Conferencia);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function selecionarArroz(): void {
    component.alterarBusca('ARR-001');

    const produto = component.produtosEncontrados()
      .find((item) => item.sku === 'ARR-001');

    if (!produto) {
      throw new Error('Produto demonstrativo não encontrado.');
    }

    component.selecionarProduto(produto);
  }

  function prepararContagem(
    quantidade: string,
    justificativa = '',
  ): void {
    selecionarArroz();

    component.alterarQuantidade(quantidade);
    component.alterarJustificativa(justificativa);
  }

  function prepararOcorrencia(
    quantidade: string,
    justificativa = 'Produto perdido.',
  ): void {
    component.alterarModo('ocorrencia');

    selecionarArroz();

    component.alterarTipoOcorrencia('perda');
    component.alterarQuantidade(quantidade);
    component.alterarJustificativa(justificativa);
  }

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

  describe('Estado inicial e seleção de produto', () => {
    it('deve iniciar no modo de conferência física', () => {
      expect(component.modo()).toBe('contagem');
      expect(component.produtoSelecionado()).toBeUndefined();
      expect(component.quantidade()).toBe('');
      expect(component.revisao()).toBeNull();
    });

    it('deve desabilitar a quantidade sem produto selecionado', () => {
      const campo = fixture.nativeElement.querySelector(
        '#conferencia-quantidade',
      ) as HTMLInputElement;

      expect(campo.disabled).toBe(true);
    });

    it('deve selecionar produto através da interface', () => {
      const busca = fixture.nativeElement.querySelector(
        '#conferencia-busca',
      ) as HTMLInputElement;

      busca.value = 'ARR-001';

      busca.dispatchEvent(
        new Event('input', { bubbles: true }),
      );

      fixture.detectChanges();

      const opcao = fixture.nativeElement.querySelector(
        '.opcao-produto',
      ) as HTMLButtonElement;

      opcao.click();

      fixture.detectChanges();

      expect(component.produtoSelecionado()?.sku)
        .toBe('ARR-001');

      const campo = fixture.nativeElement.querySelector(
        '#conferencia-quantidade',
      ) as HTMLInputElement;

      expect(campo.disabled).toBe(false);
    });

    it('deve limpar quantidade e justificativa ao remover produto', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.removerProduto();

      expect(component.produtoSelecionado()).toBeUndefined();
      expect(component.quantidade()).toBe('');
      expect(component.justificativa()).toBe('');
      expect(component.comparacao()).toBeNull();
    });

    it('deve apresentar mensagem quando a busca não encontra produtos', () => {
      component.alterarBusca('produto-inexistente');

      fixture.detectChanges();

      expect(fixture.nativeElement.textContent)
        .toContain('Nenhum produto ativo encontrado.');
    });
  });

  describe('Conferência física', () => {
    it('deve apresentar divergência durante o preenchimento', () => {
      selecionarArroz();

      fixture.detectChanges();

      const campo = fixture.nativeElement.querySelector(
        '#conferencia-quantidade',
      ) as HTMLInputElement;

      campo.value = '10';

      campo.dispatchEvent(
        new Event('input', { bubbles: true }),
      );

      fixture.detectChanges();

      expect(component.comparacao()?.divergencia).toBe(-2);

      const comparacao = fixture.nativeElement.querySelector(
        '.comparacao',
      ) as HTMLElement;

      expect(comparacao.textContent)
        .toContain('Falta identificada');

      expect(comparacao.textContent)
        .toContain('-2');
    });

    it('deve distinguir campo vazio de uma contagem igual a zero', () => {
      selecionarArroz();

      expect(component.comparacao()).toBeNull();

      component.alterarQuantidade('0');

      expect(component.comparacao()?.quantidadeContada)
        .toBe(0);

      expect(component.comparacao()?.divergencia)
        .toBe(-12);
    });

    it('deve impedir revisão de divergência sem justificativa', () => {
      prepararContagem('10');

      component.revisar();

      fixture.detectChanges();

      expect(component.revisao()).toBeNull();

      const alerta = fixture.nativeElement.querySelector(
        '[role="alert"]',
      ) as HTMLElement;

      expect(alerta.textContent)
        .toContain('justificativa');
    });

    it('deve preparar registro sem divergência e sem proposta de ajuste', () => {
      prepararContagem('12');

      component.revisar();

      fixture.detectChanges();

      const revisao = component.revisao();

      expect(revisao?.tipo).toBe('contagem');

      if (revisao?.tipo !== 'contagem') {
        throw new Error('Revisão de contagem esperada.');
      }

      expect(revisao.previa.situacao)
        .toBe('sem_divergencia');

      expect(
        obterBotao('Registrar conferência'),
      ).toBeTruthy();
    });

    it('deve preparar proposta de ajuste quando houver divergência', () => {
      prepararContagem('10', 'Diferença na contagem.');

      component.revisar();

      fixture.detectChanges();

      const revisao = component.revisao();

      if (revisao?.tipo !== 'contagem') {
        throw new Error('Revisão de contagem esperada.');
      }

      expect(revisao.previa.saldoReferencia).toBe(12);
      expect(revisao.previa.quantidadeContada).toBe(10);
      expect(revisao.previa.divergencia).toBe(-2);

      expect(
        obterBotao('Enviar proposta de ajuste'),
      ).toBeTruthy();
    });
  });

  describe('Perdas e avarias', () => {
    it('deve trocar de modo e limpar o formulário anterior', () => {
      prepararContagem('10', 'Diferença encontrada.');

      fixture.detectChanges();

      obterBotao('Perdas e avarias').click();

      fixture.detectChanges();

      expect(component.modo()).toBe('ocorrencia');
      expect(component.produtoSelecionado()).toBeUndefined();
      expect(component.quantidade()).toBe('');
      expect(component.justificativa()).toBe('');
      expect(component.comparacao()).toBeNull();

      expect(
        fixture.nativeElement.querySelector(
          '#conferencia-tipo',
        ),
      ).toBeTruthy();
    });

    it('deve exigir seleção do tipo de ocorrência', () => {
      component.alterarModo('ocorrencia');

      selecionarArroz();

      component.alterarQuantidade('2');
      component.alterarJustificativa('Produto afetado.');

      component.revisar();

      expect(component.revisao()).toBeNull();

      expect(component.erroFormulario())
        .toContain('tipo de ocorrência');
    });

    it('deve impedir revisão de ocorrência superior ao saldo', () => {
      prepararOcorrencia('13');

      component.revisar();

      expect(component.revisao()).toBeNull();

      expect(component.erroFormulario())
        .toContain('ultrapassa');
    });

    it('deve apresentar os detalhes da ocorrência na revisão', () => {
      prepararOcorrencia('2');

      component.alterarTipoOcorrencia('avaria');
      component.revisar();

      fixture.detectChanges();

      const revisao = component.revisao();

      if (revisao?.tipo !== 'ocorrencia') {
        throw new Error('Revisão de ocorrência esperada.');
      }

      expect(revisao.previa.dados.tipo).toBe('avaria');
      expect(revisao.previa.quantidade).toBe(2);
      expect(revisao.previa.saldoReferencia).toBe(12);

      const resumo = fixture.nativeElement.querySelector(
        '.resumo-quantidades',
      ) as HTMLElement;

      expect(resumo.textContent).toContain('Avaria');

      expect(
        obterBotao('Enviar ocorrência'),
      ).toBeTruthy();
    });
  });

  describe('Revisão e integridade', () => {
    it('deve preservar os dados ao voltar da revisão', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.revisar();
      component.voltar();

      expect(component.revisao()).toBeNull();

      expect(component.produtoSelecionado()?.sku)
        .toBe('ARR-001');

      expect(component.quantidade()).toBe('10');

      expect(component.justificativa())
        .toBe('Diferença encontrada.');
    });

    it('deve bloquear alterações durante a revisão', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.revisar();

      const revisaoOriginal = component.revisao();

      component.alterarQuantidade('99');
      component.alterarJustificativa('Outro motivo.');
      component.alterarModo('ocorrencia');
      component.removerProduto();

      expect(component.quantidade()).toBe('10');

      expect(component.justificativa())
        .toBe('Diferença encontrada.');

      expect(component.modo()).toBe('contagem');

      expect(component.produtoSelecionado()?.sku)
        .toBe('ARR-001');

      expect(component.revisao()).toEqual(revisaoOriginal);
    });

    it('não deve registrar conferência sem confirmação do servidor', () => {
      prepararContagem('12');

      component.revisar();

      fixture.detectChanges();

      obterBotao('Registrar conferência').click();

      fixture.detectChanges();

      expect(component.revisao()).not.toBeNull();

      expect(component.produtoSelecionado()?.estoque)
        .toBe(12);

      const alerta = fixture.nativeElement.querySelector(
        '[role="alert"]',
      ) as HTMLElement;

      expect(alerta.textContent)
        .toContain('Nenhum registro ou alteração');
    });

    it('não deve alterar saldo ao tentar enviar proposta de ajuste', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.revisar();
      component.confirmar();

      expect(component.produtoSelecionado()?.estoque)
        .toBe(12);

      expect(component.revisao()).not.toBeNull();

      expect(component.erroFormulario())
        .toContain('não está disponível');
    });

    it('não deve reduzir saldo ao tentar enviar uma perda', () => {
      prepararOcorrencia('2');

      component.revisar();
      component.confirmar();

      expect(component.produtoSelecionado()?.estoque)
        .toBe(12);

      expect(component.revisao()).not.toBeNull();

      expect(component.erroFormulario())
        .toContain('não está disponível');
    });

    it('deve bloquear confirmação e retorno durante carregamento', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.revisar();

      const revisaoOriginal = component.revisao();

      component.carregando.set(true);

      fixture.detectChanges();

      expect(obterBotao('Enviando...').disabled)
        .toBe(true);

      expect(obterBotao('Voltar e editar').disabled)
        .toBe(true);

      component.confirmar();
      component.voltar();
      component.limparFormulario();

      expect(component.revisao()).toEqual(revisaoOriginal);
      expect(component.erroFormulario()).toBe('');
    });

    it('deve limpar o formulário sem alterar o estoque demonstrativo', () => {
      prepararContagem('10', 'Diferença encontrada.');

      component.revisar();
      component.voltar();
      component.limparFormulario();

      expect(component.produtoSelecionado()).toBeUndefined();
      expect(component.termoBusca()).toBe('');
      expect(component.quantidade()).toBe('');
      expect(component.justificativa()).toBe('');
      expect(component.erroFormulario()).toBe('');
      expect(component.revisao()).toBeNull();

      selecionarArroz();

      expect(component.produtoSelecionado()?.estoque)
        .toBe(12);
    });
  });
});