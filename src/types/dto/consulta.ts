import type { AutorizacaoResponseDTO, EncomendaPendenteResponseDTO, TipoPessoa } from './portaria';
import type { Unidade } from '@/types/unidade';

export type StatusConsulta = 'AUTORIZADO' | 'BLOQUEADO' | 'CONHECIDO' | 'NOVO' | 'MORADOR';

export interface MoradorResponseDTO {
  nome: string;
  telefone: string | null;
  titular: boolean;
}

export interface VeiculoResponseDTO {
  modelo: string;
  cor: string;
  placa: string;
}

export interface UnidadeResponseDTO {
  unidade: Unidade;
  ramal: string;
  moradores: MoradorResponseDTO[];
  veiculos: VeiculoResponseDTO[];
  vagas: string[];
}

export interface BloqueioResponseDTO {
  id: number;
  nome: string | null;
  placa: string | null;
  motivo: string;
  bloqueadoPor: string;
  data: string;
  bloqueadoEm: string;
}

export interface VisitaResponseDTO {
  id: string;
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  dataHora: string;
  unidade: Unidade | null;
  morador: string | null;
  porteiro: string;
  negada: boolean;
}

export interface PessoaConsultadaResponseDTO {
  id: string;
  nome: string;
  tipo: TipoPessoa | 'MORADOR';
  empresa: string | null;
  documento: string | null;
  placa: string | null;
  status: StatusConsulta;
  destino: UnidadeResponseDTO | null;
  visitas: VisitaResponseDTO[];
  autorizacao: AutorizacaoResponseDTO | null;
  bloqueio: BloqueioResponseDTO | null;
  encomendas: EncomendaPendenteResponseDTO[];
}

export interface ConsultaResponseDTO {
  encontrou: boolean;
  pessoas: PessoaConsultadaResponseDTO[];
}

export interface PessoaNaPortariaRequestDTO {
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  placa: string | null;
  documento: string | null;
  unidade: Unidade | null;
}

export interface RegistrarEntradaRequestDTO extends PessoaNaPortariaRequestDTO {
  unidade: Unidade;
  liberadoPor: string;
  idAutorizacao: number | null;
}

export interface RegistrarEntradaNegadaRequestDTO extends PessoaNaPortariaRequestDTO {
  motivo: string | null;
}
