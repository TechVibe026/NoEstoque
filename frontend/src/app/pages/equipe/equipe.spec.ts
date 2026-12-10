import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Equipe } from './equipe';

describe('Equipe', () => {
  let component: Equipe;
  let fixture: ComponentFixture<Equipe>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Equipe],
    }).compileComponents();

    fixture = TestBed.createComponent(Equipe);
    component = fixture.componentInstance;
    elemento = fixture.nativeElement;

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve iniciar no perfil demonstrativo de dono', () => {
    expect(component.perfilDemo()).toBe('dono');
    expect(component.podeAcessarEquipe()).toBe(true);
  });

  it('deve apresentar os cinco membros demonstrativos', () => {
    expect(component.resumo()).toEqual({
      total: 5,
      ativos: 4,
      inativos: 1,
    });

    expect(elemento.querySelectorAll('.membro').length).toBe(5);
  });

  it('deve pesquisar membros pelo nome', () => {
    component.alterarBusca('Carlos');
    fixture.detectChanges();

    expect(component.membrosFiltrados().length).toBe(1);
    expect(component.membrosFiltrados()[0].nome).toBe('Carlos Mendes');
    expect(elemento.querySelectorAll('.membro').length).toBe(1);
  });

  it('deve pesquisar membros pelo e-mail', () => {
    component.alterarBusca('juliana@example.com');
    fixture.detectChanges();

    expect(component.membrosFiltrados().length).toBe(1);
    expect(component.membrosFiltrados()[0].nome).toBe('Juliana Santos');
  });

  it('deve apresentar estado vazio quando a busca não encontrar membros', () => {
    component.alterarBusca('inexistente');
    fixture.detectChanges();

    expect(component.membrosFiltrados().length).toBe(0);
    expect(elemento.querySelector('.estado-vazio')).toBeTruthy();
  });

  it('deve permitir ao dono convidar gerentes e funcionários', () => {
    component.abrirConvite();
    fixture.detectChanges();

    expect(component.conviteAberto()).toBe(true);
    expect(component.perfis()).toEqual(['gerente', 'funcionario']);

    const select = elemento.querySelector<HTMLSelectElement>(
      '#convite-perfil',
    );

    expect(select).toBeTruthy();
    expect(Array.from(select!.options).map(option => option.value))
      .toEqual(['gerente', 'funcionario']);
  });

  it('deve permitir ao gerente convidar somente funcionários', () => {
    component.alterarPerfilDemo('gerente');
    component.abrirConvite();
    fixture.detectChanges();

    expect(component.podeAcessarEquipe()).toBe(true);
    expect(component.perfis()).toEqual(['funcionario']);

    component.alterarPerfilConvite('gerente');

    expect(component.perfilConvite()).toBe('funcionario');
  });

  it('deve impedir o funcionário de acessar a administração da equipe', () => {
    component.alterarPerfilDemo('funcionario');
    component.abrirConvite();
    fixture.detectChanges();

    expect(component.podeAcessarEquipe()).toBe(false);
    expect(component.conviteAberto()).toBe(false);
    expect(component.membrosFiltrados()).toEqual([]);
    expect(elemento.querySelector('.acesso-negado')).toBeTruthy();
    expect(elemento.querySelector('.lista-equipe')).toBeNull();
    expect(elemento.querySelector('.resumo')).toBeNull();
  });

  it('deve ignorar um perfil demonstrativo inválido', () => {
    component.alterarPerfilDemo('administrador');

    expect(component.perfilDemo()).toBe('dono');
  });

  it('deve limpar a busca e cancelar operações ao trocar de perfil', () => {
    component.alterarBusca('Carlos');
    component.abrirConvite();
    component.alterarEmail('novo@example.com');

    component.alterarPerfilDemo('gerente');

    expect(component.busca()).toBe('');
    expect(component.conviteAberto()).toBe(false);
    expect(component.email()).toBe('');
    expect(component.revisao()).toBeNull();
    expect(component.erro()).toBe('');
  });

  it('deve rejeitar um convite com e-mail inválido', () => {
    component.abrirConvite();
    component.alterarEmail('email-invalido');
    component.revisarConvite();

    fixture.detectChanges();

    expect(component.revisao()).toBeNull();
    expect(component.erro()).toBeTruthy();
    expect(elemento.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('deve rejeitar um convite para um e-mail já cadastrado', () => {
    component.abrirConvite();
    component.alterarEmail(' CARLOS@EXAMPLE.COM ');
    component.revisarConvite();

    expect(component.revisao()).toBeNull();
    expect(component.erro()).toBeTruthy();
  });

  it('deve normalizar o e-mail antes de revisar o convite', () => {
    component.abrirConvite();
    component.alterarEmail(' NOVO@EXAMPLE.COM ');
    component.alterarPerfilConvite('gerente');
    component.revisarConvite();

    expect(component.revisao()).toEqual({
      tipo: 'convite',
      dados: {
        email: 'novo@example.com',
        perfil: 'gerente',
      },
    });
  });

  it('não deve simular o envio de um convite sem integração', () => {
    const membrosAntes = component.membrosFiltrados()
      .map(membro => ({ ...membro }));

    component.abrirConvite();
    component.alterarEmail('novo@example.com');
    component.revisarConvite();
    component.confirmar();

    fixture.detectChanges();

    expect(component.erro()).toContain(
      'Nenhum convite ou acesso foi alterado',
    );

    expect(component.membrosFiltrados()).toEqual(membrosAntes);
    expect(component.resumo().total).toBe(5);
    expect(elemento.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('deve permitir voltar da revisão para o formulário de convite', () => {
    component.abrirConvite();
    component.alterarEmail('novo@example.com');
    component.revisarConvite();
    component.voltar();

    fixture.detectChanges();

    expect(component.revisao()).toBeNull();
    expect(component.conviteAberto()).toBe(true);
    expect(component.email()).toBe('novo@example.com');
    expect(elemento.querySelector('#convite-email')).toBeTruthy();
  });

  it('deve limpar os dados ao cancelar um convite', () => {
    component.abrirConvite();
    component.alterarEmail('novo@example.com');
    component.alterarPerfilConvite('gerente');
    component.cancelar();

    expect(component.conviteAberto()).toBe(false);
    expect(component.email()).toBe('');
    expect(component.perfilConvite()).toBe('funcionario');
    expect(component.revisao()).toBeNull();
    expect(component.erro()).toBe('');
  });

  it('deve impedir o dono de desativar ou alterar o próprio perfil', () => {
    component.revisarDesativacao('USR-DEMO-004');

    expect(component.revisao()).toBeNull();

    component.revisarPerfil('USR-DEMO-004');

    expect(component.revisao()).toBeNull();
  });

  it('deve permitir ao gerente revisar a desativação de um funcionário', () => {
    component.alterarPerfilDemo('gerente');
    component.revisarDesativacao('USR-DEMO-001');

    expect(component.revisao()).toEqual({
      tipo: 'desativacao',
      membro: expect.objectContaining({
        id: 'USR-DEMO-001',
        perfil: 'funcionario',
      }),
    });
  });

  it('deve impedir o gerente de desativar o dono ou a si mesmo', () => {
    component.alterarPerfilDemo('gerente');

    component.revisarDesativacao('USR-DEMO-004');
    expect(component.revisao()).toBeNull();

    component.revisarDesativacao('USR-DEMO-003');
    expect(component.revisao()).toBeNull();
  });

  it('deve impedir o gerente de promover um funcionário', () => {
    component.alterarPerfilDemo('gerente');
    component.revisarPerfil('USR-DEMO-001');

    expect(component.revisao()).toBeNull();
  });

  it('deve impedir operações sobre membros inativos', () => {
    component.revisarDesativacao('USR-DEMO-005');
    expect(component.revisao()).toBeNull();

    component.revisarPerfil('USR-DEMO-005');
    expect(component.revisao()).toBeNull();
  });

  it('não deve alterar o estado de um membro ao confirmar uma desativação', () => {
    const membrosAntes = component.membrosFiltrados()
      .map(membro => ({ ...membro }));

    component.revisarDesativacao('USR-DEMO-001');
    component.confirmar();

    expect(component.erro()).toContain(
      'Nenhum convite ou acesso foi alterado',
    );

    expect(component.membrosFiltrados()).toEqual(membrosAntes);
    expect(component.resumo().ativos).toBe(4);
  });

  it('deve permitir ao dono revisar a promoção de um funcionário sem efetivá-la', () => {
    component.revisarPerfil('USR-DEMO-001');

    expect(component.revisao()).toEqual({
      tipo: 'perfil',
      membro: expect.objectContaining({
        id: 'USR-DEMO-001',
        perfil: 'funcionario',
      }),
      novoPerfil: 'gerente',
    });

    component.confirmar();

    const membro = component.membrosFiltrados()
      .find(item => item.id === 'USR-DEMO-001');

    expect(membro?.perfil).toBe('funcionario');
    expect(component.erro()).toBeTruthy();
  });

  it('deve bloquear novas operações enquanto existir uma revisão', () => {
    component.revisarDesativacao('USR-DEMO-001');

    const revisaoOriginal = component.revisao();

    component.abrirConvite();
    component.revisarPerfil('USR-DEMO-002');
    component.alterarBusca('Carlos');

    expect(component.revisao()).toEqual(revisaoOriginal);
    expect(component.conviteAberto()).toBe(false);
    expect(component.busca()).toBe('');
  });

  it('deve revalidar a autorização antes de confirmar uma operação', () => {
    component.revisarPerfil('USR-DEMO-001');

    component.perfilDemo.set('gerente');
    component.confirmar();

    expect(component.erro()).toContain('autorizada');

    const membro = component.membrosFiltrados()
      .find(item => item.id === 'USR-DEMO-001');

    expect(membro?.perfil).toBe('funcionario');
  });
});