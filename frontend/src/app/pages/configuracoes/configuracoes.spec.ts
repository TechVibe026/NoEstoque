import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Configuracoes } from './configuracoes';

import { vi } from 'vitest';

describe('Configuracoes', () => {
  let fixture: ComponentFixture<Configuracoes>;
  let component: Configuracoes;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Configuracoes],
    }).compileComponents();

    fixture = TestBed.createComponent(Configuracoes);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve iniciar com perfil dono', () => {
    expect(component.perfilDemo()).toBe('dono');
  });

  it('deve apresentar o nome demonstrativo', () => {
    expect(component.nome()).toBe('Mercado Central');
  });

  it('deve iniciar sem alterações pendentes', () => {
    expect(component.possuiAlteracoes()).toBe(false);
  });

  it('deve iniciar sem logotipo personalizado', () => {
    expect(component.logoExibido()).toBeNull();
  });

  it('deve permitir edição pelo dono', () => {
    expect(component.podeEditar()).toBe(true);
  });

  it('deve bloquear edição pelo gerente', () => {
    component.alterarPerfilDemo('gerente');

    expect(component.podeEditar()).toBe(false);
  });

  it('deve bloquear edição pelo funcionário', () => {
    component.alterarPerfilDemo('funcionario');

    expect(component.podeEditar()).toBe(false);
  });

  it('deve ignorar perfil inválido', () => {
    component.alterarPerfilDemo('invalido');

    expect(component.perfilDemo()).toBe('dono');
  });

  it('deve permitir alterar o nome', () => {
    component.alterarNome('Mercado São João');

    expect(component.nome()).toBe('Mercado São João');
    expect(component.possuiAlteracoes()).toBe(true);
  });

  it('deve atualizar a pré-visualização do nome', () => {
    component.alterarNome('Mercado São João');

    expect(component.nomePreview()).toBe(
      'Mercado São João',
    );
  });

  it('deve normalizar o nome na pré-visualização', () => {
    component.alterarNome('  Mercado   São João  ');

    expect(component.nomePreview()).toBe(
      'Mercado São João',
    );
  });

  it('deve apresentar nome padrão quando vazio', () => {
    component.alterarNome('');

    expect(component.nomePreview()).toBe(
      'Nome da empresa',
    );
  });

  it('deve bloquear alteração do nome pelo gerente', () => {
    component.alterarPerfilDemo('gerente');
    component.alterarNome('Nome não autorizado');

    expect(component.nome()).toBe('Mercado Central');
  });

  it('deve rejeitar nome vazio ao salvar', () => {
    component.alterarNome('');
    component.salvar();

    expect(component.erro()).toBe(
      'Informe o nome da empresa.',
    );
  });

  it('deve rejeitar nome acima do limite', () => {
    component.alterarNome('A'.repeat(121));
    component.salvar();

    expect(component.erro()).not.toBe('');
  });

  it('deve bloquear salvamento não autorizado', () => {
    component.alterarPerfilDemo('funcionario');
    component.salvar();

    expect(component.erro()).toContain(
      'não possui permissão',
    );
  });

  it('não deve simular persistência no servidor', () => {
    component.alterarNome('Novo Mercado');
    component.salvar();

    expect(component.aviso()).toContain(
      'Nenhuma alteração foi salva no servidor.',
    );

    expect(component.possuiAlteracoes()).toBe(true);
  });

  it('não deve apresentar confirmação sem alterações', () => {
    component.salvar();

    expect(component.aviso()).toBe('');
  });

  it('deve restaurar o formulário ao cancelar', () => {
    component.alterarNome('Novo Mercado');
    component.cancelar();

    expect(component.nome()).toBe('Mercado Central');
    expect(component.possuiAlteracoes()).toBe(false);
  });

  it('deve limpar mensagens ao cancelar', () => {
    component.alterarNome('');
    component.salvar();
    component.cancelar();

    expect(component.erro()).toBe('');
    expect(component.aviso()).toBe('');
  });

  it('deve descartar edição ao trocar de perfil', () => {
    component.alterarNome('Novo Mercado');
    component.alterarPerfilDemo('gerente');

    expect(component.nome()).toBe('Mercado Central');
    expect(component.possuiAlteracoes()).toBe(false);
  });

  it('deve manter o logotipo padrão ao restaurar', () => {
    component.restaurarLogotipo();

    expect(component.logoExibido()).toBeNull();
    expect(component.logotipo()).toBeNull();
  });

  it('deve apresentar o título da página', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(
      elemento.querySelector('h1')?.textContent?.trim(),
    ).toBe('Configurações da empresa');
  });

  it('deve apresentar o formulário para o dono', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(
      elemento.querySelector('#nome-empresa'),
    ).not.toBeNull();
  });

  it('deve ocultar o formulário para o gerente', () => {
    component.alterarPerfilDemo('gerente');
    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;

    expect(
      elemento.querySelector('#nome-empresa'),
    ).toBeNull();

    expect(elemento.textContent).toContain(
      'Acesso restrito',
    );
  });

  it('deve ocultar o formulário para o funcionário', () => {
    component.alterarPerfilDemo('funcionario');
    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;

    expect(
      elemento.querySelector('#logotipo-empresa'),
    ).toBeNull();
  });

  it('deve informar que o ambiente é demonstrativo', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    expect(elemento.textContent).toContain(
      'Ambiente demonstrativo',
    );
  });

  it('deve desabilitar salvamento sem alterações', () => {
    const elemento: HTMLElement = fixture.nativeElement;

    const botao = elemento.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    expect(botao.disabled).toBe(true);
  });

  it('deve habilitar salvamento após edição', () => {
    component.alterarNome('Novo Mercado');
    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;

    const botao = elemento.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    expect(botao.disabled).toBe(false);
  });

  it('deve bloquear salvamento durante validação da imagem', () => {
    component.alterarNome('Novo Mercado');
    component.validandoImagem.set(true);

    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;

    const botao = elemento.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    expect(botao.disabled).toBe(true);

    component.salvar();

    expect(component.aviso()).toBe('');
  });

    describe('Seleção de logotipo', () => {
    function criarEvento(arquivo: File): Event {
      return {
        target: {
          files: [arquivo],
          value: '',
        },
      } as unknown as Event;
    }

    it('deve rejeitar arquivo PDF', async () => {
      const arquivo = new File(
        ['conteudo'],
        'documento.pdf',
        { type: 'application/pdf' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.erro()).toContain('PNG');
      expect(component.logotipo()).toBeNull();
      expect(component.previewUrl()).toBeNull();
    });

    it('deve rejeitar imagem SVG', async () => {
      const arquivo = new File(
        ['<svg></svg>'],
        'logo.svg',
        { type: 'image/svg+xml' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.erro()).not.toBe('');
      expect(component.logotipo()).toBeNull();
    });

    it('deve rejeitar imagem acima de 2 MB', async () => {
      const arquivo = new File(
        [new Uint8Array(2 * 1024 * 1024 + 1)],
        'logo.png',
        { type: 'image/png' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.erro()).toContain('2 MB');
      expect(component.logotipo()).toBeNull();
    });

    it('deve rejeitar arquivo vazio', async () => {
      const arquivo = new File(
        [],
        'logo.png',
        { type: 'image/png' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.erro()).toContain('vazio');
    });

    it('deve impedir seleção pelo gerente', async () => {
      component.alterarPerfilDemo('gerente');

      const arquivo = new File(
        ['imagem'],
        'logo.png',
        { type: 'image/png' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.logotipo()).toBeNull();
      expect(component.previewUrl()).toBeNull();
      expect(component.validandoImagem()).toBe(false);
    });

    it('deve impedir seleção pelo funcionário', async () => {
      component.alterarPerfilDemo('funcionario');

      const arquivo = new File(
        ['imagem'],
        'logo.png',
        { type: 'image/png' },
      );

      await component.selecionarLogotipo(
        criarEvento(arquivo),
      );

      expect(component.logotipo()).toBeNull();
      expect(component.previewUrl()).toBeNull();
    });

    it('deve ignorar seleção sem arquivo', async () => {
      const evento = {
        target: {
          files: [],
          value: '',
        },
      } as unknown as Event;

      await component.selecionarLogotipo(evento);

      expect(component.erro()).toBe('');
      expect(component.logotipo()).toBeNull();
    });
  });

    describe('Pré-visualização de imagens', () => {
    const url = 'blob:logotipo-teste';

    function criarEvento(): Event {
      return {
        target: {
          files: [
            new File(
              ['imagem'],
              'logo.png',
              { type: 'image/png' },
            ),
          ],
          value: '',
        },
      } as unknown as Event;
    }

    beforeEach(() => {
      vi.spyOn(URL, 'createObjectURL')
        .mockReturnValue(url);

      vi.spyOn(URL, 'revokeObjectURL')
        .mockImplementation(() => {});

    Object.defineProperty(Image.prototype, 'decode', {
        configurable: true,
        writable: true,
        value: vi.fn().mockResolvedValue(undefined),
        });

      vi.spyOn(Image.prototype, 'naturalWidth', 'get')
        .mockReturnValue(512);

      vi.spyOn(Image.prototype, 'naturalHeight', 'get')
        .mockReturnValue(512);
    });

    afterEach(() => {
        component.ngOnDestroy();
        vi.restoreAllMocks();
        Reflect.deleteProperty(Image.prototype, 'decode');
     });

    it('deve apresentar a prévia de imagem válida', async () => {
      await component.selecionarLogotipo(criarEvento());

      expect(component.previewUrl()).toBe(url);
      expect(component.logotipo()).not.toBeNull();
      expect(component.possuiAlteracoes()).toBe(true);
      expect(component.validandoImagem()).toBe(false);
    });

    it('deve rejeitar imagem que não pode ser decodificada', async () => {
      vi.mocked(Image.prototype.decode)
        .mockRejectedValueOnce(new Error('Imagem inválida'));

      await component.selecionarLogotipo(criarEvento());

      expect(component.previewUrl()).toBeNull();
      expect(component.erro()).toContain(
        'Não foi possível abrir',
      );
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
    });

    it('deve rejeitar imagem acima das dimensões permitidas', async () => {
      vi.spyOn(Image.prototype, 'naturalWidth', 'get')
        .mockReturnValue(5000);

      await component.selecionarLogotipo(criarEvento());

      expect(component.previewUrl()).toBeNull();
      expect(component.erro()).toContain('4096');
    });

    it('deve liberar a imagem ao restaurar o padrão', async () => {
      await component.selecionarLogotipo(criarEvento());

      component.restaurarLogotipo();

      expect(component.previewUrl()).toBeNull();
      expect(component.logotipo()).toBeNull();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
    });

    it('deve liberar a imagem ao cancelar', async () => {
      await component.selecionarLogotipo(criarEvento());

      component.cancelar();

      expect(component.previewUrl()).toBeNull();
      expect(component.possuiAlteracoes()).toBe(false);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
    });

    it('deve ignorar validação concluída após cancelamento', async () => {
      let concluir!: () => void;

      vi.mocked(Image.prototype.decode)
        .mockReturnValueOnce(
          new Promise<void>((resolve) => {
            concluir = resolve;
          }),
        );

      const selecao = component.selecionarLogotipo(
        criarEvento(),
      );

      component.cancelar();

      concluir();
      await selecao;

      expect(component.previewUrl()).toBeNull();
      expect(component.logotipo()).toBeNull();
      expect(component.validandoImagem()).toBe(false);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
    });
  });

});