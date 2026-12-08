import { Produto } from './produto.models';

export function criarProdutosDemo(): Produto[] {
  return [
    {
      nome: 'Arroz 5kg',
      sku: 'ARR-001',
      categoria: 'Alimentos',
      unidade: 'UN',
      estoque: 12,
      estoqueMinimo: 5,
      ativo: true,
    },
    {
      nome: 'Feijão 1kg',
      sku: 'FEI-002',
      categoria: 'Alimentos',
      unidade: 'UN',
      estoque: 8,
      estoqueMinimo: 10,
      ativo: true,
    },
    {
      nome: 'Café 500g',
      sku: 'CAF-003',
      categoria: 'Bebidas',
      unidade: 'UN',
      estoque: 20,
      estoqueMinimo: 8,
      ativo: true,
    },
    {
      nome: 'Açúcar 1kg',
      sku: 'ACU-004',
      categoria: 'Alimentos',
      unidade: 'UN',
      estoque: 0,
      estoqueMinimo: 6,
      ativo: true,
    },
    {
      nome: 'Óleo de soja 900ml',
      sku: 'OLE-005',
      categoria: 'Alimentos',
      unidade: 'UN',
      estoque: 5,
      estoqueMinimo: 5,
      ativo: true,
    },
    {
      nome: 'Detergente 500ml',
      sku: 'DET-006',
      categoria: 'Limpeza',
      unidade: 'UN',
      estoque: 18,
      estoqueMinimo: 7,
      ativo: true,
    },
  ];
}