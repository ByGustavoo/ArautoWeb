import type { Unidade } from '@/types/unidade';
import type { BloqueioResponseDTO, UnidadeResponseDTO } from './consulta';
import type { RetiradaResponseDTO } from './encomendas';
import type { RegistroDeEntradaResponseDTO } from './entradas';
import type { EncomendaPendenteResponseDTO } from './portaria';

export interface UnidadeDaListaResponseDTO extends UnidadeResponseDTO {
  encomendasPendentes: number;
}

export interface CadastrarUnidadeRequestDTO {
  unidade: Unidade;
  ramal: string;
  vagas: string[];
  titular: { nome: string; telefone: string | null } | null;
}

export interface PaginaDaUnidadeResponseDTO {
  unidade: UnidadeResponseDTO;
  entradas: RegistroDeEntradaResponseDTO[];
  encomendasPendentes: EncomendaPendenteResponseDTO[];
  encomendasRetiradas: RetiradaResponseDTO[];
  podeExcluir: boolean;
  unidades: UnidadeResponseDTO[];
  bloqueios: BloqueioResponseDTO[];
}

export interface GuardarMoradorRequestDTO {
  nomeAtual: string | null;
  nome: string;
  telefone: string | null;
  titular: boolean;
}

export interface RemoverMoradorRequestDTO {
  nome: string;
  novoTitular: string | null;
}

export interface GuardarVeiculoRequestDTO {
  placaAtual: string | null;
  placa: string;
  modelo: string;
  cor: string;
}

export interface EditarUnidadeRequestDTO {
  ramal: string;
  vagas: string[];
}
