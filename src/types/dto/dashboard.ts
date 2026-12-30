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

export interface UltimaNegadaResponseDTO {
  nome: string;
  dataHora: string;
}

export interface DashboardResponseDTO extends RelatorioResponseDTO {
  entradasDeHoje: number;
  normalAteEstaHora: number;
  entradasNegadas: number;
  ultimaNegada: UltimaNegadaResponseDTO | null;
  periodoAnterior: { entradas: number; negadas: number } | null;
  encomendasPendentes: EncomendaPendenteResponseDTO[];
}
