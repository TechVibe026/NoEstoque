import { describe, expect, it } from 'vitest';

import {
  DadosDecisao,
  ResponsavelAprovacao,
  SolicitacaoAprovacao,
  SolicitacaoBase,
} from './aprovacao.models';

import {
  podeDecidirAprovacao,
  podeDecidirSolicitacao,
  nomeEstadoAprovacao,
  nomeTipoSolicitacao,
  nomeProdutoSolicitacao,
  skuProdutoSolicitacao,
  filtrarSolicitacoes,
  foiAutoaprovada,
  validarDecisao,
} from './aprovacao.utils';

const funcionario: ResponsavelAprovacao = {
  id: 'usuario-001',
  nome: 'Funcionário Teste',
  perfil: 'funcionario',
};

const gerente: ResponsavelAprovacao = {
  id: 'usuario-002',
  nome: 'Gerente Teste',
  perfil: 'gerente',
};

const dono: ResponsavelAprovacao = {
  id: 'usuario-003',
  nome: 'Dono Teste',
  perfil: 'dono',
};

const base: SolicitacaoBase = {
  id: 'SOL-001',
  autor: funcionario,
  dataRegistro: '2026-12-08T18:00:00',
  conteudo: {
    tipo: 'ajuste_contagem',
    conferencia: {
      dados: {
        produtoSku: 'ARR-001',
        quantidadeContada: '10',
        justificativa: 'Diferença na conferência.',
        dataOcorrencia: '2026-12-08T17:30:00',
      },
      produtoNome: 'Arroz 5kg',
      unidade: 'UN',
      saldoReferencia: 12,
      quantidadeContada: 10,
      divergencia: -2,
      situacao: 'falta',
    },
  },
};

const pendente: SolicitacaoAprovacao = {
  ...base,
  estado: 'pendente',
  decisao: null,
};

const aprovada: SolicitacaoAprovacao = {
  ...base,
  id: 'SOL-002',
  estado: 'aprovada',
  movimentacaoId: 'MOV-001',
  decisao: {
    responsavel: gerente,
    dataDecisao: '2026-12-08T19:00:00',
    justificativa: '',
  },
};

const rejeitada: SolicitacaoAprovacao = {
  ...base,
  id: 'SOL-003',
  estado: 'rejeitada',
  decisao: {
    responsavel: dono,
    dataDecisao: '2026-12-08T19:30:00',
    justificativa: 'Necessária nova conferência.',
  },
};

const perda: SolicitacaoAprovacao = {
  ...base,
  id: 'SOL-004',
  estado: 'pendente',
  decisao: null,
  dataRegistro: '2026-12-08T20:00:00',
  conteudo: {
    tipo: 'ocorrencia',
    ocorrencia: {
      dados: {
        produtoSku: 'CAF-003',
        tipo: 'perda',
        quantidade: '2',
        justificativa: 'Produto perdido.',
        dataOcorrencia: '2026-12-08T19:45:00',
      },
      produtoNome: 'Café 500g',
      unidade: 'UN',
      saldoReferencia: 20,
      quantidade: 2,
    },
  },
};

const dadosDecisao: DadosDecisao = {
  solicitacaoId: 'SOL-001',
  acao: 'aprovar',
  justificativa: '',
};

describe('Permissões de aprovação', () => {
  it('deve permitir decisão pelo dono', () => {
    expect(podeDecidirAprovacao('dono')).toBe(true);
  });

  it('deve permitir decisão pelo gerente', () => {
    expect(podeDecidirAprovacao('gerente')).toBe(true);
  });

  it('deve impedir decisão pelo funcionário', () => {
    expect(podeDecidirAprovacao('funcionario')).toBe(false);
  });

  it('deve impedir decisão sem perfil', () => {
    expect(podeDecidirAprovacao(null)).toBe(false);
  });

  it('deve permitir decisão em solicitação pendente', () => {
    expect(podeDecidirSolicitacao(pendente, 'dono'))
      .toBe(true);
  });

  it('deve impedir nova decisão em solicitação aprovada', () => {
    expect(podeDecidirSolicitacao(aprovada, 'dono'))
      .toBe(false);
  });

  it('deve impedir nova decisão em solicitação rejeitada', () => {
    expect(podeDecidirSolicitacao(rejeitada, 'gerente'))
      .toBe(false);
  });

  it('deve impedir funcionário de decidir solicitação pendente', () => {
    expect(podeDecidirSolicitacao(pendente, 'funcionario'))
      .toBe(false);
  });
});

describe('Apresentação das solicitações', () => {
  it('deve apresentar os nomes dos estados', () => {
    expect(nomeEstadoAprovacao('pendente')).toBe('Pendente');
    expect(nomeEstadoAprovacao('aprovada')).toBe('Aprovada');
    expect(nomeEstadoAprovacao('rejeitada')).toBe('Rejeitada');
  });

  it('deve identificar ajuste de contagem', () => {
    expect(nomeTipoSolicitacao(pendente))
      .toBe('Ajuste de contagem');
  });

  it('deve identificar perda de estoque', () => {
    expect(nomeTipoSolicitacao(perda))
      .toBe('Perda de estoque');
  });

  it('deve identificar avaria', () => {
    const conteudo = perda.conteudo;

    if (conteudo.tipo !== 'ocorrencia') {
      throw new Error('Fixture de ocorrência inválida.');
    }

    const avaria: SolicitacaoAprovacao = {
      ...perda,
      conteudo: {
        tipo: 'ocorrencia',
        ocorrencia: {
          ...conteudo.ocorrencia,
          dados: {
            ...conteudo.ocorrencia.dados,
            tipo: 'avaria',
          },
        },
      },
    };

    expect(nomeTipoSolicitacao(avaria)).toBe('Avaria');
  });

  it('deve identificar produto da conferência', () => {
    expect(nomeProdutoSolicitacao(pendente))
      .toBe('Arroz 5kg');

    expect(skuProdutoSolicitacao(pendente))
      .toBe('ARR-001');
  });

  it('deve identificar produto da ocorrência', () => {
    expect(nomeProdutoSolicitacao(perda))
      .toBe('Café 500g');

    expect(skuProdutoSolicitacao(perda))
      .toBe('CAF-003');
  });
});

describe('Pesquisa e filtros de aprovação', () => {
  const solicitacoes = [
    pendente,
    aprovada,
    rejeitada,
    perda,
  ];

  it('deve listar todas as solicitações', () => {
    expect(filtrarSolicitacoes(solicitacoes, 'todas'))
      .toHaveLength(4);
  });

  it('deve filtrar solicitações pendentes', () => {
    expect(filtrarSolicitacoes(solicitacoes, 'pendente'))
      .toHaveLength(2);
  });

  it('deve filtrar solicitações aprovadas', () => {
    expect(filtrarSolicitacoes(solicitacoes, 'aprovada'))
      .toEqual([aprovada]);
  });

  it('deve filtrar solicitações rejeitadas', () => {
    expect(filtrarSolicitacoes(solicitacoes, 'rejeitada'))
      .toEqual([rejeitada]);
  });

  it('deve pesquisar pelo nome do produto', () => {
    expect(
      filtrarSolicitacoes(solicitacoes, 'todas', 'arroz'),
    ).toHaveLength(3);
  });

  it('deve pesquisar pelo SKU sem distinguir maiúsculas', () => {
    expect(
      filtrarSolicitacoes(solicitacoes, 'todas', 'caf-003'),
    ).toEqual([perda]);
  });

  it('deve pesquisar pelo identificador da solicitação', () => {
    expect(
      filtrarSolicitacoes(solicitacoes, 'todas', 'SOL-002'),
    ).toEqual([aprovada]);
  });

  it('deve pesquisar pelo nome do autor', () => {
    expect(
      filtrarSolicitacoes(
        solicitacoes,
        'todas',
        'Funcionário Teste',
      ),
    ).toHaveLength(4);
  });

  it('deve combinar pesquisa e filtro de estado', () => {
    expect(
      filtrarSolicitacoes(
        solicitacoes,
        'pendente',
        'café',
      ),
    ).toEqual([perda]);
  });

  it('deve retornar lista vazia sem resultados', () => {
    expect(
      filtrarSolicitacoes(
        solicitacoes,
        'todas',
        'inexistente',
      ),
    ).toEqual([]);
  });

  it('deve ordenar solicitações da mais recente para a mais antiga', () => {
    const resultado = filtrarSolicitacoes(
      solicitacoes,
      'todas',
    );

    expect(resultado[0].id).toBe('SOL-004');
  });

  it('não deve modificar a lista original ao ordenar', () => {
    const original = [...solicitacoes];

    filtrarSolicitacoes(solicitacoes, 'todas');

    expect(solicitacoes).toEqual(original);
  });
});

describe('Rastreabilidade e autoaprovação', () => {
  it('deve identificar aprovação realizada por outra pessoa', () => {
    expect(foiAutoaprovada(aprovada)).toBe(false);
  });

  it('deve identificar gerente aprovando ocorrência própria', () => {
    const propria: SolicitacaoAprovacao = {
      ...aprovada,
      autor: gerente,
    };

    expect(foiAutoaprovada(propria)).toBe(true);
  });

  it('não deve identificar solicitação pendente como autoaprovada', () => {
    expect(foiAutoaprovada(pendente)).toBe(false);
  });

  it('não deve identificar rejeição como autoaprovação', () => {
    const propria: SolicitacaoAprovacao = {
      ...rejeitada,
      autor: dono,
    };

    expect(foiAutoaprovada(propria)).toBe(false);
  });
});

describe('Validação de decisões', () => {
  it('deve aceitar aprovação pelo dono', () => {
    expect(validarDecisao(dadosDecisao, pendente, 'dono'))
      .toBeNull();
  });

  it('deve aceitar aprovação pelo gerente', () => {
    expect(validarDecisao(dadosDecisao, pendente, 'gerente'))
      .toBeNull();
  });

  it('deve permitir gerente decidir solicitação própria', () => {
    const propria: SolicitacaoAprovacao = {
      ...pendente,
      autor: gerente,
    };

    expect(validarDecisao(dadosDecisao, propria, 'gerente'))
      .toBeNull();
  });

  it('deve rejeitar decisão pelo funcionário', () => {
    expect(
      validarDecisao(dadosDecisao, pendente, 'funcionario'),
    ).toContain('permissão');
  });

  it('deve rejeitar decisão sem perfil', () => {
    expect(
      validarDecisao(dadosDecisao, pendente, null),
    ).toContain('permissão');
  });

  it('deve rejeitar solicitação inexistente', () => {
    expect(
      validarDecisao(dadosDecisao, undefined, 'dono'),
    ).not.toBeNull();
  });

  it('deve rejeitar identificador incompatível', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          solicitacaoId: 'OUTRO-ID',
        },
        pendente,
        'dono',
      ),
    ).not.toBeNull();
  });

  it('deve impedir nova decisão sobre solicitação aprovada', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          solicitacaoId: aprovada.id,
        },
        aprovada,
        'dono',
      ),
    ).toContain('já possui uma decisão');
  });

  it('deve impedir nova decisão sobre solicitação rejeitada', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          solicitacaoId: rejeitada.id,
        },
        rejeitada,
        'gerente',
      ),
    ).toContain('já possui uma decisão');
  });

  it('deve exigir justificativa na rejeição', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          acao: 'rejeitar',
        },
        pendente,
        'dono',
      ),
    ).toContain('motivo da rejeição');
  });

  it('deve rejeitar justificativa composta apenas por espaços', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          acao: 'rejeitar',
          justificativa: '   ',
        },
        pendente,
        'gerente',
      ),
    ).not.toBeNull();
  });

  it('deve aceitar rejeição devidamente justificada', () => {
    expect(
      validarDecisao(
        {
          ...dadosDecisao,
          acao: 'rejeitar',
          justificativa: 'Necessária nova conferência.',
        },
        pendente,
        'gerente',
      ),
    ).toBeNull();
  });

  it('não deve alterar o estado ao validar uma decisão', () => {
    validarDecisao(dadosDecisao, pendente, 'dono');

    expect(pendente.estado).toBe('pendente');
    expect(pendente.decisao).toBeNull();
  });
});