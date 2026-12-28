import type { VisitaResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaResponseDTO, EntradaResponseDTO } from '@/types/dto/portaria';
import type { PessoaFicticia } from './visitas';

export const REGISTROS_DA_SESSAO = {
  entradas: [] as EntradaResponseDTO[],
  visitas: [] as VisitaResponseDTO[],
  pessoas: [] as PessoaFicticia[],
  encomendas: [] as EncomendaResponseDTO[],
  retiradas: [] as RetiradaResponseDTO[],
  autorizacoesUsadas: new Map<number, string>(),
};
