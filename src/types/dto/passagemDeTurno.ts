import type { CategoriaRecado, RecadoResponseDTO, TurnoResponseDTO } from './portaria';

export interface RecadoResolvidoResponseDTO extends RecadoResponseDTO {
  resolucao: { por: string; em: string };
}

export interface NumerosDoTurnoResponseDTO {
  entradas: number;
  entradasNegadas: number;
  encomendasQueChegaram: number;
  encomendasRetiradas: number;
}

export interface PassagemDeTurnoResponseDTO {
  turno: TurnoResponseDTO;
  numeros: NumerosDoTurnoResponseDTO;
  emAberto: RecadoResponseDTO[];
  resolvidos: RecadoResolvidoResponseDTO[];
  autorizadosPorChegar: number;
  encomendasPendentes: number;
  encomendasParadas: number;
}

export interface EscreverRecadoRequestDTO {
  texto: string;
  categoria: CategoriaRecado;
}

export interface TurnoPassadoResponseDTO {
  em: string;
  proximoPorteiro: { nome: string; usuario: string } | null;
}
