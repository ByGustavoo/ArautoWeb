import type { Unidade } from '@/types/unidade';
import type { EncomendaPendenteResponseDTO } from './portaria';

export interface PeriodoRequestDTO {
  inicio: string;
  fim: string;
}

export interface EntradasPorDiaResponseDTO {
  dia: string;
  visitantes: number;
  entregadores: number;
}

export interface TotalDaUnidadeResponseDTO {
  unidade: Unidade;
  total: number;
}

export interface RelatorioResponseDTO {
  entradasPorDia: EntradasPorDiaResponseDTO[];
  visitasPorUnidade: TotalDaUnidadeResponseDTO[];
  encomendasPorUnidade: TotalDaUnidadeResponseDTO[];
}

export interface DashboardResponseDTO extends RelatorioResponseDTO {
  entradasNegadas: number;
  entradasDeHoje: number;
  negadasDeHoje: { total: number; ultimaEm: string | null };
  encomendasPendentes: EncomendaPendenteResponseDTO[];
}
