import type { EntradasPorDiaResponseDTO } from '@/types/dto/dashboard';
import { diasEntre, formatarDiaMes, formatarDiaPorExtenso } from '@/utils/datas';

const MAXIMO_DE_DIAS_EM_BARRAS = 45;
const DIAS_NA_SEMANA = 7;
const SEGUNDA_FEIRA = 1;

export interface BarraDoGrafico {
  inicio: string;
  fim: string;
  visitantes: number;
  entregadores: number;
}

type Intervalo = Pick<BarraDoGrafico, 'inicio' | 'fim'>;

export function mostraPorSemana(dias: number): boolean {
  return dias > MAXIMO_DE_DIAS_EM_BARRAS;
}

export function contarBarras(dias: number): number {
  return mostraPorSemana(dias) ? Math.ceil(dias / DIAS_NA_SEMANA) : dias;
}

function comecaSemana(dia: string): boolean {
  return new Date(`${dia}T00:00:00Z`).getUTCDay() === SEGUNDA_FEIRA;
}

export function montarBarras(dias: readonly EntradasPorDiaResponseDTO[]): BarraDoGrafico[] {
  const porSemana = mostraPorSemana(dias.length);
  const barras: BarraDoGrafico[] = [];
  dias.forEach(({ dia, visitantes, entregadores }) => {
    const atual = barras.at(-1);
    if (!porSemana || !atual || comecaSemana(dia)) {
      barras.push({ inicio: dia, fim: dia, visitantes, entregadores });
      return;
    }
    atual.fim = dia;
    atual.visitantes += visitantes;
    atual.entregadores += entregadores;
  });
  return barras;
}

export function contemDia({ inicio, fim }: Intervalo, dia: string | undefined): boolean {
  return dia !== undefined && dia >= inicio && dia <= fim;
}

export function nomearBarra(barra: Intervalo, porSemana: boolean, hoje?: string): string {
  if (!porSemana) return formatarDiaPorExtenso(barra.inicio);
  if (contemDia(barra, hoje)) return 'Esta semana, até hoje';
  const { inicio, fim } = barra;
  if (inicio === fim) return formatarDiaPorExtenso(inicio);
  const inteira = diasEntre(inicio, fim) + 1 === DIAS_NA_SEMANA;
  return `${inteira ? 'Semana de' : 'De'} ${formatarDiaMes(inicio)} a ${formatarDiaMes(fim)}`;
}
