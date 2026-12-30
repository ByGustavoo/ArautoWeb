import type { EntradasPorDiaResponseDTO, PeriodoRequestDTO, TotalDaUnidadeResponseDTO } from '@/types/dto/dashboard';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { diasEntre, formatarData, formatarDiaMes, somarDias } from '@/utils/datas';
import { limitarDia } from './calendario';
import { ordenarUnidades } from './unidades';

export const PERIODOS = [7, 30, 90] as const;
export const PERIODO_PADRAO = 30;

export function periodoAteHoje(dias: number, hoje: string): PeriodoRequestDTO {
  return { inicio: somarDias(hoje, 1 - dias), fim: hoje.slice(0, 10) };
}

export function primeiroDiaDoHistorico(hoje: string): string {
  return periodoAteHoje(Math.max(...PERIODOS), hoje).inicio;
}

export function diasProntos(
  { inicio, fim }: PeriodoRequestDTO,
  hoje: string,
  opcoes: readonly number[] = PERIODOS,
): number | null {
  if (fim !== hoje.slice(0, 10)) return null;
  return opcoes.find((dias) => periodoAteHoje(dias, hoje).inicio === inicio) ?? null;
}

function ehDiaDoHistorico(dia: string | null, hoje: string): dia is string {
  if (!dia || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return false;
  const data = new Date(`${dia}T00:00:00Z`);
  const existe = !Number.isNaN(data.getTime()) && data.toISOString().startsWith(dia);
  return existe && limitarDia(dia, primeiroDiaDoHistorico(hoje), hoje.slice(0, 10)) === dia;
}

export function lerPeriodo(
  endereco: URLSearchParams,
  hoje: string,
  opcoes: readonly number[] = PERIODOS,
  padrao: number = PERIODO_PADRAO,
): PeriodoRequestDTO {
  const inicio = endereco.get('de');
  const fim = endereco.get('ate');
  if (ehDiaDoHistorico(inicio, hoje) && ehDiaDoHistorico(fim, hoje) && inicio <= fim) return { inicio, fim };
  const pedido = endereco.get('periodo');
  return periodoAteHoje(opcoes.find((dias) => String(dias) === pedido) ?? padrao, hoje);
}

export function escreverPeriodo(
  periodo: PeriodoRequestDTO,
  hoje: string,
  opcoes: readonly number[] = PERIODOS,
  padrao: number = PERIODO_PADRAO,
): Record<string, string> {
  const dias = diasProntos(periodo, hoje, opcoes);
  if (dias === padrao) return {};
  return dias ? { periodo: String(dias) } : { de: periodo.inicio, ate: periodo.fim };
}

export interface EscolhaDoPeriodo {
  inicio: string;
  fim: string | null;
}

export function marcarDia({ inicio, fim }: EscolhaDoPeriodo, dia: string): EscolhaDoPeriodo {
  if (fim) return { inicio: dia, fim: null };
  return dia < inicio ? { inicio: dia, fim: inicio } : { inicio, fim: dia };
}

export function descreverDatas({ inicio, fim }: EscolhaDoPeriodo): string {
  return !fim || fim === inicio ? formatarDiaMes(inicio) : `${formatarDiaMes(inicio)} a ${formatarDiaMes(fim)}`;
}

export function descreverDatasComAno({ inicio, fim }: PeriodoRequestDTO): string {
  if (inicio === fim) return formatarData(inicio);
  const mesmoAno = inicio.slice(0, 4) === fim.slice(0, 4);
  return `${mesmoAno ? formatarDiaMes(inicio) : formatarData(inicio)} a ${formatarData(fim)}`;
}

export function somarUnidades(unidades: { total: number }[]): number {
  return unidades.reduce((soma, { total }) => soma + total, 0);
}

export function contarDias({ inicio, fim }: PeriodoRequestDTO): string {
  const dias = diasEntre(inicio, fim) + 1;
  return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

export function descreverPeriodo(periodo: PeriodoRequestDTO, hoje: string): string {
  const dias = diasProntos(periodo, hoje);
  if (dias) return `nos últimos ${dias} dias`;
  return `${periodo.inicio === periodo.fim ? 'em' : 'de'} ${descreverDatas(periodo)}`;
}

type Contagem = Pick<EntradasPorDiaResponseDTO, 'visitantes' | 'entregadores'>;

export function descreverContagem(quando: string, { visitantes, entregadores }: Contagem): string {
  const deVisitantes = `${visitantes} ${visitantes === 1 ? 'visitante' : 'visitantes'}`;
  const deEntregadores = `${entregadores} ${entregadores === 1 ? 'entregador' : 'entregadores'}`;
  return `${quando}: ${deVisitantes} e ${deEntregadores}, ${visitantes + entregadores} no total`;
}

export function alturaDeOndeSai(anteriores: readonly number[], posicao: number, total: number): number {
  const ponto = (total > 1 ? posicao / (total - 1) : 1) * Math.max(0, anteriores.length - 1);
  const antes = anteriores[Math.floor(ponto)] ?? 0;
  const depois = anteriores[Math.ceil(ponto)] ?? 0;
  return antes + (depois - antes) * (ponto % 1);
}

export function estaNoPeriodo(dataHora: string, { inicio, fim }: PeriodoRequestDTO): boolean {
  const dia = dataHora.slice(0, 10);
  return dia >= inicio && dia <= fim;
}

type EntradaContada = Pick<RegistroDeEntradaResponseDTO, 'dataHora' | 'tipo'>;

export function contarPorDia(
  entradas: readonly EntradaContada[],
  { inicio, fim }: PeriodoRequestDTO,
): EntradasPorDiaResponseDTO[] {
  const dias = Array.from({ length: diasEntre(inicio, fim) + 1 }, (_, indice) => ({
    dia: somarDias(inicio, indice),
    visitantes: 0,
    entregadores: 0,
  }));
  const porDia = new Map(dias.map((dia) => [dia.dia, dia]));
  entradas.forEach(({ dataHora, tipo }) => {
    const dia = porDia.get(dataHora.slice(0, 10));
    if (dia) dia[tipo === 'VISITANTE' ? 'visitantes' : 'entregadores'] += 1;
  });
  return dias;
}

export function somarEntradas(dias: readonly EntradasPorDiaResponseDTO[]) {
  const visitantes = dias.reduce((soma, dia) => soma + dia.visitantes, 0);
  const entregadores = dias.reduce((soma, dia) => soma + dia.entregadores, 0);
  return { visitantes, entregadores, total: visitantes + entregadores };
}

type ContagemDaUnidade = Omit<TotalDaUnidadeResponseDTO, 'titular'>;

export function contarPorUnidade(itens: readonly { unidade: Unidade | null }[]): ContagemDaUnidade[] {
  const totais = new Map<string, ContagemDaUnidade>();
  itens.forEach(({ unidade }) => {
    if (!unidade) return;
    const chave = chaveDaUnidade(unidade);
    totais.set(chave, { unidade, total: (totais.get(chave)?.total ?? 0) + 1 });
  });
  return ordenarUnidades([...totais.values()]).sort((a, b) => b.total - a.total);
}

const MAXIMO_DE_LINHAS = 4;
const FOLGA_ACIMA_DO_MAIOR = 1.1;
const PASSOS = [1, 2, 5, 10, 25, 50];

export function linhasDaEscala(maior: number): number[] {
  const alvo = Math.max(maior * FOLGA_ACIMA_DO_MAIOR, MAXIMO_DE_LINHAS);
  let grandeza = 1;
  for (;;) {
    const passo = PASSOS.map((base) => base * grandeza).find((opcao) => Math.ceil(alvo / opcao) <= MAXIMO_DE_LINHAS);
    if (passo) return Array.from({ length: Math.ceil(alvo / passo) }, (_, indice) => (indice + 1) * passo);
    grandeza *= 100;
  }
}

export function posicoesComData(total: number): number[] {
  const passo = total <= 7 ? 1 : total <= 35 ? 5 : Math.ceil(total / 30) * 5;
  const ultima = total - 1;
  const regulares = Array.from({ length: Math.ceil(total / passo) }, (_, indice) => indice * passo);
  return [...regulares.filter((posicao) => posicao === 0 || ultima - posicao > passo / 2), ultima].filter(
    (posicao, indice, todas) => todas.indexOf(posicao) === indice,
  );
}
