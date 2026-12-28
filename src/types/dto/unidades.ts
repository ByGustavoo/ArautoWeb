import type { Unidade } from '@/types/unidade';
import type { UnidadeResponseDTO } from './consulta';

export interface UnidadeDaListaResponseDTO extends UnidadeResponseDTO {
  encomendasPendentes: number;
}

export interface CadastrarUnidadeRequestDTO {
  unidade: Unidade;
  ramal: string;
  vagas: string[];
  titular: { nome: string; telefone: string | null } | null;
}
