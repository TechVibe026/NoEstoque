import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { Feedback } from './feedback';
import { TipoFeedback } from './feedback.models';

describe('Feedback', () => {
  let fixture: ComponentFixture<Feedback>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Feedback],
    }).compileComponents();

    fixture = TestBed.createComponent(Feedback);

    fixture.componentRef.setInput('tipo', 'vazio');
    fixture.componentRef.setInput('titulo', 'Nenhum registro');

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o título informado', () => {
    expect(fixture.nativeElement.textContent)
      .toContain('Nenhum registro');
  });

  it('deve apresentar a mensagem complementar', () => {
    fixture.componentRef.setInput(
      'mensagem',
      'Altere os filtros da pesquisa.',
    );

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('Altere os filtros da pesquisa.');
  });

  it('não deve exibir mensagem quando estiver vazia', () => {
    expect(
      fixture.nativeElement.querySelector('.feedback-mensagem'),
    ).toBeNull();
  });

  const tipos: TipoFeedback[] = [
    'carregando',
    'vazio',
    'erro',
    'sucesso',
    'aviso',
    'acesso-negado',
    'resultado-incerto',
  ];

  for (const tipo of tipos) {
    it(`deve renderizar o estado ${tipo}`, () => {
      fixture.componentRef.setInput('tipo', tipo);
      fixture.detectChanges();

      const elemento =
        fixture.nativeElement.querySelector('.feedback');

      expect(elemento.getAttribute('data-tipo')).toBe(tipo);
    });
  }

  it('deve indicar carregamento acessível', () => {
    fixture.componentRef.setInput('tipo', 'carregando');
    fixture.detectChanges();

    const elemento =
      fixture.nativeElement.querySelector('.feedback');

    expect(elemento.getAttribute('aria-busy')).toBe('true');

    expect(
      fixture.nativeElement.querySelector('.feedback-spinner'),
    ).not.toBeNull();
  });

  it('não deve indicar carregamento no estado vazio', () => {
    expect(
      fixture.nativeElement.querySelector('.feedback-spinner'),
    ).toBeNull();

    expect(
      fixture.nativeElement
        .querySelector('.feedback')
        .hasAttribute('aria-busy'),
    ).toBe(false);
  });

  it('deve anunciar erros como alerta', () => {
    fixture.componentRef.setInput('tipo', 'erro');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]'),
    ).not.toBeNull();
  });

  it('deve anunciar acesso negado como alerta', () => {
    fixture.componentRef.setInput('tipo', 'acesso-negado');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]'),
    ).not.toBeNull();
  });

  it('deve anunciar resultado incerto como alerta', () => {
    fixture.componentRef.setInput('tipo', 'resultado-incerto');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]'),
    ).not.toBeNull();
  });

  it('deve anunciar sucesso como status', () => {
    fixture.componentRef.setInput('tipo', 'sucesso');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="status"]'),
    ).not.toBeNull();
  });

  it('não deve exibir botão sem ação informada', () => {
    expect(
      fixture.nativeElement.querySelector('button'),
    ).toBeNull();
  });

  it('deve emitir evento ao executar uma ação', () => {
    const listener = vi.fn();

    fixture.componentInstance.acao.subscribe(listener);

    fixture.componentRef.setInput(
      'textoAcao',
      'Tentar novamente',
    );

    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('deve impedir ações quando desabilitadas', () => {
    const listener = vi.fn();

    fixture.componentInstance.acao.subscribe(listener);
    fixture.componentRef.setInput('textoAcao', 'Tentar novamente');
    fixture.componentRef.setInput('acaoDesabilitada', true);

    fixture.detectChanges();

    const botao = fixture.nativeElement.querySelector('button');

    expect(botao.disabled).toBe(true);

    botao.click();
    fixture.componentInstance.executarAcao();

    expect(listener).not.toHaveBeenCalled();
  });

  it('não deve emitir ação sem texto informado', () => {
    const listener = vi.fn();

    fixture.componentInstance.acao.subscribe(listener);
    fixture.componentInstance.executarAcao();

    expect(listener).not.toHaveBeenCalled();
  });
});