import type { Unidade } from '@/types/unidade';
import type { TipoPessoa, ValidadeAutorizacao } from './portaria';

export type SituacaoDaEntrada = 'REGISTRADA' | 'NEGADA' | 'ANULADA';

export interface RegistroDeEntradaResponseDTO {
  id: number;
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  placa: string | null;
  unidade: Unidade | null;
  dataHora: string;
  situacao: SituacaoDaEntrada;
  liberadoPor: string | null;
  autorizacao: { id: number; validade: ValidadeAutorizacao } | null;
  porteiro: string;
  motivo: string | null;
  anulacao: { por: string; em: string } | null;
}

export interface EntradasDoDiaResponseDTO {
  dia: string;
  primeiroDia: string;
  entradas: RegistroDeEntradaResponseDTO[];
}
