import type { VisitaResponseDTO } from '@/types/dto/consulta';
import type { EntradaResponseDTO } from '@/types/dto/portaria';
import type { PessoaFicticia } from './visitas';

export const REGISTROS_DA_SESSAO = {
  entradas: [] as EntradaResponseDTO[],
  visitas: [] as VisitaResponseDTO[],
  pessoas: [] as PessoaFicticia[],
  autorizacoesUsadas: new Map<number, string>(),
};
