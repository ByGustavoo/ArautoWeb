import type { Unidade } from '@/types/unidade';

export type TipoDeAcao = 'ENTRADA' | 'ENCOMENDA' | 'AUTORIZACAO' | 'BLOQUEIO' | 'CADASTRO' | 'TURNO';

export interface MudancaImportadaResponseDTO {
  linha: number;
  nome: string;
  unidade: Unidade;
  mudanca: string;
}

export interface AcaoResponseDTO {
  id: string;
  em: string;
  por: string;
  tipo: TipoDeAcao;
  descricao: string;
  alvo: string | null;
  unidade: Unidade | null;
  pessoas: string[];
  placas: string[];
  importacao: { arquivo: string; mudancas: MudancaImportadaResponseDTO[] } | null;
}

export interface UsuarioDoRegistroResponseDTO {
  nome: string;
  cargo: string;
  ativo: boolean;
}

export interface RegistroDeAcoesResponseDTO {
  acoes: AcaoResponseDTO[];
  usuarios: UsuarioDoRegistroResponseDTO[];
}
