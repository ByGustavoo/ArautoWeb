import type { Unidade } from '@/types/unidade';
import type { BloqueioResponseDTO, UnidadeResponseDTO, VeiculoResponseDTO } from './consulta';

export interface LinhaDaPlanilhaDTO {
  linha: number;
  unidade: Unidade;
  ramal: string | null;
  nome: string;
  telefone: string | null;
  titular: boolean;
  vagas: string[] | null;
  veiculo: VeiculoResponseDTO | null;
}

export interface LerPlanilhaRequestDTO {
  arquivo: string;
}

export interface PlanilhaLidaResponseDTO {
  arquivo: string;
  lidaEm: string;
  linhas: LinhaDaPlanilhaDTO[];
  unidades: UnidadeResponseDTO[];
  bloqueios: BloqueioResponseDTO[];
}

export interface ImportarPlanilhaRequestDTO {
  arquivo: string;
  linhas: LinhaDaPlanilhaDTO[];
}

export interface PlanilhaImportadaResponseDTO {
  mudancasSalvas: number;
  salvaEm: string;
}
