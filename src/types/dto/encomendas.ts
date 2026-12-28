import type { Unidade } from '@/types/unidade';
import type { UnidadeResponseDTO } from './consulta';
import type { EncomendaPendenteResponseDTO } from './portaria';

export interface EncomendasResponseDTO {
  pendentes: EncomendaPendenteResponseDTO[];
  retiradas: RetiradaResponseDTO[];
  unidades: UnidadeResponseDTO[];
}

export interface RetiradaResponseDTO extends EncomendaPendenteResponseDTO {
  retiradaPor: string;
  retiradaEm: string;
  entreguePor: string;
}

export interface RegistrarChegadaRequestDTO {
  unidade: Unidade;
  destinatario: string;
  transportadora: string | null;
  volumes: number;
  descricao: string | null;
}

export interface RegistrarRetiradaRequestDTO {
  idEncomenda: number;
  retiradaPor: string;
}
