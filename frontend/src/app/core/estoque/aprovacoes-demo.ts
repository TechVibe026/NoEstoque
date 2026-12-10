import {
  ResponsavelAprovacao,
  SolicitacaoAprovacao,
} from './aprovacao.models';

export function criarAprovacoesDemo(): SolicitacaoAprovacao[] {
  const marcos: ResponsavelAprovacao = {
    id: 'USR-DEMO-001',
    nome: 'Marcos Oliveira',
    perfil: 'funcionario',
  };

  const juliana: ResponsavelAprovacao = {
    id: 'USR-DEMO-002',
    nome: 'Juliana Santos',
    perfil: 'funcionario',
  };

  const carlos: ResponsavelAprovacao = {
    id: 'USR-DEMO-003',
    nome: 'Carlos Mendes',
    perfil: 'gerente',
  };

  const dono: ResponsavelAprovacao = {
    id: 'USR-DEMO-004',
    nome: 'Roberto Almeida',
    perfil: 'dono',
  };

  return [
    {
      id: 'SOL-DEMO-001',
      estado: 'pendente',
      autor: marcos,
      dataRegistro: '2026-12-08T14:35:00',
      decisao: null,

      conteudo: {
        tipo: 'ajuste_contagem',

        conferencia: {
          dados: {
            produtoSku: 'ARR-001',
            quantidadeContada: '10',
            justificativa:
              'Foram encontradas duas unidades a menos durante a conferência física.',
            dataOcorrencia: '2026-12-08T14:20:00',
          },

          produtoNome: 'Arroz 5kg',
          unidade: 'UN',
          saldoReferencia: 12,
          quantidadeContada: 10,
          divergencia: -2,
          situacao: 'falta',
        },
      },
    },

    {
      id: 'SOL-DEMO-002',
      estado: 'pendente',
      autor: juliana,
      dataRegistro: '2026-12-08T13:15:00',
      decisao: null,

      conteudo: {
        tipo: 'ocorrencia',

        ocorrencia: {
          dados: {
            produtoSku: 'CAF-003',
            tipo: 'perda',
            quantidade: '3',
            justificativa:
              'Três unidades foram perdidas durante a organização do estoque.',
            dataOcorrencia: '2026-12-08T13:00:00',
          },

          produtoNome: 'Café 500g',
          unidade: 'UN',
          saldoReferencia: 20,
          quantidade: 3,
        },
      },
    },

    {
      id: 'SOL-DEMO-003',
      estado: 'pendente',
      autor: carlos,
      dataRegistro: '2026-12-08T11:40:00',
      decisao: null,

      conteudo: {
        tipo: 'ocorrencia',

        ocorrencia: {
          dados: {
            produtoSku: 'FEI-002',
            tipo: 'avaria',
            quantidade: '1',
            justificativa:
              'Uma embalagem foi encontrada rompida durante a inspeção.',
            dataOcorrencia: '2026-12-08T11:25:00',
          },

          produtoNome: 'Feijão 1kg',
          unidade: 'UN',
          saldoReferencia: 8,
          quantidade: 1,
        },
      },
    },

    {
      id: 'SOL-DEMO-004',
      estado: 'aprovada',
      autor: carlos,
      dataRegistro: '2026-12-07T16:20:00',
      movimentacaoId: 'MOV-DEMO-001',

      decisao: {
        responsavel: carlos,
        dataDecisao: '2026-12-07T16:35:00',
        justificativa:
          'Avaria verificada e quantidade confirmada.',
      },

      conteudo: {
        tipo: 'ocorrencia',

        ocorrencia: {
          dados: {
            produtoSku: 'OLE-005',
            tipo: 'avaria',
            quantidade: '1',
            justificativa:
              'Embalagem danificada com vazamento identificado.',
            dataOcorrencia: '2026-12-07T16:00:00',
          },

          produtoNome: 'Óleo 900ml',
          unidade: 'UN',
          saldoReferencia: 6,
          quantidade: 1,
        },
      },
    },

    {
      id: 'SOL-DEMO-005',
      estado: 'aprovada',
      autor: juliana,
      dataRegistro: '2026-12-06T10:20:00',
      movimentacaoId: 'MOV-DEMO-002',

      decisao: {
        responsavel: dono,
        dataDecisao: '2026-12-06T11:00:00',
        justificativa:
          'Quantidade confirmada após nova conferência.',
      },

      conteudo: {
        tipo: 'ajuste_contagem',

        conferencia: {
          dados: {
            produtoSku: 'DET-006',
            quantidadeContada: '18',
            justificativa:
              'Duas unidades adicionais foram encontradas na prateleira.',
            dataOcorrencia: '2026-12-06T10:00:00',
          },

          produtoNome: 'Detergente 500ml',
          unidade: 'UN',
          saldoReferencia: 16,
          quantidadeContada: 18,
          divergencia: 2,
          situacao: 'sobra',
        },
      },
    },

    {
      id: 'SOL-DEMO-006',
      estado: 'rejeitada',
      autor: marcos,
      dataRegistro: '2026-12-05T15:30:00',

      decisao: {
        responsavel: dono,
        dataDecisao: '2026-12-05T16:10:00',
        justificativa:
          'Nova contagem necessária antes de confirmar a divergência.',
      },

      conteudo: {
        tipo: 'ajuste_contagem',

        conferencia: {
          dados: {
            produtoSku: 'ACU-004',
            quantidadeContada: '4',
            justificativa:
              'Quantidade física superior ao saldo registrado.',
            dataOcorrencia: '2026-12-05T15:15:00',
          },

          produtoNome: 'Açúcar 1kg',
          unidade: 'UN',
          saldoReferencia: 0,
          quantidadeContada: 4,
          divergencia: 4,
          situacao: 'sobra',
        },
      },
    },
  ];
}