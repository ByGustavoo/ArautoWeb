import type { CategoriaRecado, RecadoResponseDTO, TurnoResponseDTO } from './portaria';
import type { QuemPodeEntrarResponseDTO } from './sessao';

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
  turno: TurnoResponseDTO | null;
  quemPodeAssumir: QuemPodeEntrarResponseDTO[];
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
