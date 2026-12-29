import type { BloqueioResponseDTO, UnidadeResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { AutorizacaoResponseDTO, EncomendaResponseDTO, TurnoResponseDTO } from '@/types/dto/portaria';
import { ACOES_ANTERIORES, ACOES_EM_USUARIOS_ANTERIORES, EDICOES_ANTERIORES, IMPORTACOES_ANTERIORES } from './acoesAnteriores';
import { AUTORIZACOES } from './autorizacoes';
import { BLOQUEIOS } from './bloqueios';
import { CONDOMINIO } from './condominio';
import { RECADOS } from './recados';
import { TURNO_ATUAL } from './turno';
import { UNIDADES } from './unidades';
import { USUARIOS_FICTICIOS } from './usuarios';
import type { PessoaFicticia } from './visitas';

export const REGISTROS_DA_SESSAO = {
  movimento: [] as RegistroDeEntradaResponseDTO[],
  anulacoes: new Map<number, { por: string; em: string }>(),
  pessoas: [] as PessoaFicticia[],
  encomendas: [] as EncomendaResponseDTO[],
  retiradas: [] as RetiradaResponseDTO[],
  autorizacoes: [...AUTORIZACOES],
  cancelamentos: [] as { autorizacao: AutorizacaoResponseDTO; por: string; em: string }[],
  bloqueios: [...BLOQUEIOS],
  desbloqueios: [] as { bloqueio: BloqueioResponseDTO; motivo: string | null; por: string; em: string }[],
  recados: [...RECADOS],
  reaberturas: [] as { idRecado: number; resolucao: { por: string; em: string }; por: string; em: string }[],
  turno: TURNO_ATUAL,
  unidades: [...UNIDADES] as UnidadeResponseDTO[],
  acoesEmUnidades: [...ACOES_ANTERIORES],
  acoesEmUsuarios: [...ACOES_EM_USUARIOS_ANTERIORES],
  usuarios: [...USUARIOS_FICTICIOS],
  pedidosDeSenha: [] as { idUsuario: string; em: string }[],
  condominio: CONDOMINIO,
  nomesDoCondominio: [] as { antigo: string; novo: string; por: string; em: string }[],
  edicoes: [...EDICOES_ANTERIORES],
  importacoes: [...IMPORTACOES_ANTERIORES],
  turnosPassados: [] as { turno: TurnoResponseDTO; por: string; em: string }[],
};
