import type { Unidade } from '@/types/unidade';
import type { BloqueioResponseDTO, UnidadeResponseDTO } from './consulta';
import type { AutorizacaoResponseDTO, ValidadeAutorizacao } from './portaria';

export interface BloqueioDetalhadoResponseDTO extends BloqueioResponseDTO {
  ultimaTentativa: string | null;
}

export interface RegrasDeAcessoResponseDTO {
  autorizacoes: AutorizacaoResponseDTO[];
  bloqueios: BloqueioDetalhadoResponseDTO[];
  unidades: UnidadeResponseDTO[];
}

export interface AutorizarRequestDTO {
  nome: string;
  placa: string | null;
  unidade: Unidade;
  quemPediu: string;
  validade: ValidadeAutorizacao;
}

export interface BloquearRequestDTO {
  nome: string | null;
  placa: string | null;
  motivo: string;
}

export interface DesbloquearRequestDTO {
  idBloqueio: number;
  motivo: string | null;
}
