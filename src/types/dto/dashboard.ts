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
  titular: string | null;
}

export interface RelatorioResponseDTO {
  entradasPorDia: EntradasPorDiaResponseDTO[];
  visitasPorUnidade: TotalDaUnidadeResponseDTO[];
  encomendasPorUnidade: TotalDaUnidadeResponseDTO[];
}

export interface DashboardResponseDTO extends RelatorioResponseDTO {
  entradasDeHoje: number;
  normalAteEstaHora: number;
  negadasEm: string[];
  periodoAnterior: { entradas: number; negadas: number } | null;
  encomendasPendentes: EncomendaPendenteResponseDTO[];
}
