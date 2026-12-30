import type { EscreverRecadoRequestDTO, PassagemDeTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { CategoriaRecado, RecadoResponseDTO, TurnoResponseDTO } from '@/types/dto/portaria';
import { diasEntre, formatarHora, formatarMomento } from '@/utils/datas';

export const DIAS_DOS_RESOLVIDOS = 7;
export const TAMANHO_MAXIMO_DO_RECADO = 200;

export interface RascunhoDeRecado {
  texto: string;
  categoria: CategoriaRecado | null;
}

export type ErrosDoRecado = Partial<Record<keyof RascunhoDeRecado, string>>;

export const RASCUNHO_VAZIO: RascunhoDeRecado = { texto: '', categoria: null };

export function validarRecado({ texto, categoria }: RascunhoDeRecado): ErrosDoRecado {
  const erros: ErrosDoRecado = {};
  if (!texto.trim()) erros.texto = 'Escreva o recado.';
  else if (texto.trim().length > TAMANHO_MAXIMO_DO_RECADO) {
    erros.texto = `Use até ${TAMANHO_MAXIMO_DO_RECADO} caracteres.`;
  }
  if (!categoria) erros.categoria = 'Escolha o assunto.';
  return erros;
}

export function prepararRecado(rascunho: RascunhoDeRecado): EscreverRecadoRequestDTO | null {
  const { texto, categoria } = rascunho;
  if (!categoria || Object.keys(validarRecado(rascunho)).length > 0) return null;
  return { texto: texto.trim(), categoria };
}

export function apareceNosResolvidos(resolvidoEm: string, agora: string): boolean {
  return diasEntre(resolvidoEm, agora) <= DIAS_DOS_RESOLVIDOS;
}

export function ordenarRecados<T extends Pick<RecadoResponseDTO, 'id' | 'dataHora'>>(recados: T[]): T[] {
  return [...recados].sort((a, b) => b.dataHora.localeCompare(a.dataHora) || b.id - a.id);
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

export function descreverTurno(turno: TurnoResponseDTO | null, agora: string): string {
  if (!turno) return 'Ninguém está na portaria agora.';
  const { porteiro, inicio } = turno;
  const hora = formatarHora(inicio);
  const desde = diasEntre(inicio, agora) === 0 ? `${hora.startsWith('01') ? 'a' : 'as'} ${hora}` : formatarMomento(inicio, agora);
  return `${porteiro} está na portaria desde ${desde}`;
}

export function explicarQuemPassa(turno: TurnoResponseDTO | null): string {
  return turno
    ? `Só quem está na portaria pode passar o turno. Agora é ${turno.porteiro}.`
    : 'Ninguém está na portaria agora. O turno começa quando um porteiro entrar.';
}

type Pendencias = Pick<
  PassagemDeTurnoResponseDTO,
  'emAberto' | 'autorizadosPorChegar' | 'encomendasPendentes' | 'encomendasParadas'
>;

export function descreverPendencias({
  emAberto,
  autorizadosPorChegar,
  encomendasPendentes,
  encomendasParadas,
}: Pendencias): { recados: string; autorizados: string; encomendas: string } {
  const paradas = encomendasParadas > 0 ? `, ${encomendasParadas} há 7 dias ou mais` : '';
  return {
    recados: escolher(emAberto.length, 'Nenhum recado para resolver', 'recado para resolver', 'recados para resolver'),
    autorizados: escolher(
      autorizadosPorChegar,
      'Nenhum autorizado por chegar',
      'autorizado ainda não chegou',
      'autorizados ainda não chegaram',
    ),
    encomendas:
      escolher(encomendasPendentes, 'Nenhuma encomenda para retirar', 'encomenda para retirar', 'encomendas para retirar') + paradas,
  };
}

function escolher(total: number, nenhum: string, singular: string, plural: string): string {
  if (total === 0) return nenhum;
  return `${total} ${total === 1 ? singular : plural}`;
}
