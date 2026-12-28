import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import type { PessoaFicticia } from './visitas';

export const REGISTROS_DA_SESSAO = {
  movimento: [] as RegistroDeEntradaResponseDTO[],
  anulacoes: new Map<number, { por: string; em: string }>(),
  pessoas: [] as PessoaFicticia[],
  encomendas: [] as EncomendaResponseDTO[],
  retiradas: [] as RetiradaResponseDTO[],
};
