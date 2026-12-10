import { Membro } from './equipe.models';

export function criarEquipeDemo(): Membro[] {
  return [
    {
      id: 'USR-DEMO-004',
      nome: 'Roberto Almeida',
      email: 'roberto@example.com',
      perfil: 'dono',
      ativo: true,
    },
    {
      id: 'USR-DEMO-003',
      nome: 'Carlos Mendes',
      email: 'carlos@example.com',
      perfil: 'gerente',
      ativo: true,
    },
    {
      id: 'USR-DEMO-001',
      nome: 'Marcos Oliveira',
      email: 'marcos@example.com',
      perfil: 'funcionario',
      ativo: true,
    },
    {
      id: 'USR-DEMO-002',
      nome: 'Juliana Santos',
      email: 'juliana@example.com',
      perfil: 'funcionario',
      ativo: true,
    },
    {
      id: 'USR-DEMO-005',
      nome: 'Ana Ribeiro',
      email: 'ana@example.com',
      perfil: 'funcionario',
      ativo: false,
    },
  ];
}