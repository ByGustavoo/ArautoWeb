import type { BloqueioResponseDTO, UnidadeResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { AutorizacaoResponseDTO, EncomendaResponseDTO, TurnoResponseDTO } from '@/types/dto/portaria';
import { ACOES_ANTERIORES, ACOES_EM_USUARIOS_ANTERIORES, EDICOES_ANTERIORES, IMPORTACOES_ANTERIORES } from './acoesAnteriores';
import { AUTORIZACOES } from './autorizacoes';
import { BLOQUEIOS } from './bloqueios';
import { escreverCadastro, lerCadastro } from './cadastroGuardado';
import { CONDOMINIO } from './condominio';
import { RECADOS } from './recados';
import { TURNO_ATUAL } from './turno';
import { UNIDADES } from './unidades';
import { USUARIOS_FICTICIOS } from './usuarios';
import type { PessoaFicticia } from './visitas';

const cadastro = lerCadastro();

export const REGISTROS_DA_SESSAO = {
  preparado: cadastro !== null,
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
  turno: cadastro ? cadastro.turno : (TURNO_ATUAL as TurnoResponseDTO | null),
  unidades: [...UNIDADES] as UnidadeResponseDTO[],
  acoesEmUnidades: [...ACOES_ANTERIORES],
  acoesEmUsuarios: [...ACOES_EM_USUARIOS_ANTERIORES],
  usuarios: cadastro?.usuarios ?? [...USUARIOS_FICTICIOS],
  condominio: cadastro?.condominio ?? CONDOMINIO,
  nomesDoCondominio: [] as { antigo: string; novo: string; por: string; em: string }[],
  edicoes: [...EDICOES_ANTERIORES],
  importacoes: [...IMPORTACOES_ANTERIORES],
  trocasDeTurno: [] as { de: string | null; para: string; por: string; em: string }[],
};

export function guardarCadastro(): void {
  if (REGISTROS_DA_SESSAO.preparado) escreverCadastro(REGISTROS_DA_SESSAO);
}
