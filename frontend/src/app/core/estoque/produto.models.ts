export interface Produto {
  nome: string;
  sku: string;
  estoque: number;
  estoqueMinimo: number;
  categoria: string;
  unidade: string;
  ativo: boolean;
}