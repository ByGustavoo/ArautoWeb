import type { CategoriaRecado } from '@/types/dto/portaria';

export const ROTULO_DA_CATEGORIA: Record<CategoriaRecado, string> = {
  SEGURANCA: 'Segurança',
  MANUTENCAO: 'Manutenção',
  ENCOMENDA: 'Encomenda',
  OUTRA: 'Outro assunto',
};

export const CATEGORIAS_DE_RECADO: CategoriaRecado[] = ['SEGURANCA', 'MANUTENCAO', 'ENCOMENDA', 'OUTRA'];
