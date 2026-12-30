import type { DashboardResponseDTO, EntradasPorDiaResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import { diasEntre, formatarDiaMes, formatarDiaPorExtenso, formatarHora, somarDias } from '@/utils/datas';
import { formatarNumero } from '@/utils/formatarNumero';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from './encomendas';
import { primeiroDiaDoHistorico, somarEntradas } from './movimentoNoPeriodo';

const DIAS_DO_NORMAL = 30;

export function periodoAnterior({ inicio, fim }: PeriodoRequestDTO, hoje: string): PeriodoRequestDTO | null {
  const anterior = { inicio: somarDias(inicio, -diasEntre(inicio, fim) - 1), fim: somarDias(inicio, -1) };
  return anterior.inicio < primeiroDiaDoHistorico(hoje) ? null : anterior;
}

export function calcularNormalAteEstaHora(entradas: readonly { dataHora: string }[], agora: string): number {
  const hora = formatarHora(agora);
  const ateEstaHora = entradas.filter(({ dataHora }) => {
    const atras = diasEntre(dataHora, agora);
    return atras >= 1 && atras <= DIAS_DO_NORMAL && formatarHora(dataHora) <= hora;
  });
  return Math.round(ateEstaHora.length / DIAS_DO_NORMAL);
}

export interface DiaMarcante {
  total: number;
  quando: string;
}

export interface ResumoDosDias {
  media: number;
  maisCheio: DiaMarcante & { dia: string };
  maisCalmo: DiaMarcante & { dia: string };
}

function marcar({ dia, visitantes, entregadores }: EntradasPorDiaResponseDTO) {
  const semana = formatarDiaPorExtenso(dia).split(',')[0]?.toLowerCase() ?? '';
  return { dia, total: visitantes + entregadores, quando: `${semana}, ${formatarDiaMes(dia)}` };
}

export function resumirDias(dias: readonly EntradasPorDiaResponseDTO[], hoje: string): ResumoDosDias | null {
  const marcados = dias.map(marcar);
  const completos = marcados.filter(({ dia }) => dia !== hoje.slice(0, 10));
  const [primeiro] = completos;
  if (!primeiro || completos.length < 2) return null;
  return {
    media: Math.round(completos.reduce((soma, { total }) => soma + total, 0) / completos.length),
    maisCheio: marcados.reduce((maior, dia) => (dia.total >= maior.total ? dia : maior), primeiro),
    maisCalmo: completos.reduce((menor, dia) => (dia.total <= menor.total ? dia : menor), primeiro),
  };
}

export type TomDaFrase = 'movimento' | 'atencao' | 'alerta' | 'melhora' | 'neutro';

export interface FraseDoNumero {
  antes: string;
  destaque: string;
  depois: string;
  tom: TomDaFrase;
}

export interface NumeroDoDashboard {
  valor: number;
  frase: FraseDoNumero;
}

function escreverFrase(destaque: string, depois = '', tom: TomDaFrase = 'neutro', antes = ''): FraseDoNumero {
  return { antes, destaque, depois, tom };
}

function nomearDiasAnteriores(dias: number): string {
  return dias === 1 ? 'dia anterior' : `${dias} dias anteriores`;
}

function compararComAntes(dias: number): string {
  return ` que ${dias === 1 ? 'no' : 'nos'} ${nomearDiasAnteriores(dias)}`;
}

function igualarComAntes(dias: number): string {
  return ` ${dias === 1 ? 'ao' : 'aos'} ${nomearDiasAnteriores(dias)}`;
}

function descreverQuemEntrou(visitantes: number, entregadores: number): string {
  const deVisitantes = `${formatarNumero(visitantes)} ${visitantes === 1 ? 'visitante' : 'visitantes'}`;
  return `${deVisitantes} e ${formatarNumero(entregadores)} ${entregadores === 1 ? 'entregador' : 'entregadores'}`;
}

export function resumirPeriodo(
  {
    entradasPorDia,
    periodoAnterior: anterior,
  }: Pick<DashboardResponseDTO, 'entradasPorDia' | 'periodoAnterior'>,
  hoje: string,
): NumeroDoDashboard {
  const { visitantes, entregadores, total: valor } = somarEntradas(entradasPorDia);
  const dias = entradasPorDia.length;
  if (!anterior) {
    const media = resumirDias(entradasPorDia, hoje)?.media;
    if (!media) return { valor, frase: escreverFrase('', descreverQuemEntrou(visitantes, entregadores)) };
    return { valor, frase: escreverFrase(`${formatarNumero(media)} por dia`, '', 'neutro', 'Cerca de ') };
  }
  const { entradas } = anterior;
  if (entradas === 0) {
    return { valor, frase: escreverFrase('Nenhuma', ` ${dias === 1 ? 'no' : 'nos'} ${nomearDiasAnteriores(dias)}`) };
  }
  if (valor === entradas) return { valor, frase: escreverFrase('Igual', igualarComAntes(dias)) };
  const porcentagem = Math.round((Math.abs(valor - entradas) / entradas) * 100);
  if (porcentagem === 0) return { valor, frase: escreverFrase('Quase igual', igualarComAntes(dias)) };
  const sentido = valor > entradas ? 'a mais' : 'a menos';
  return {
    valor,
    frase: escreverFrase(`${formatarNumero(porcentagem)}% ${sentido}`, compararComAntes(dias), 'movimento'),
  };
}

export function resumirHoje({
  entradasDeHoje: valor,
  normalAteEstaHora: normal,
}: Pick<DashboardResponseDTO, 'entradasDeHoje' | 'normalAteEstaHora'>): NumeroDoDashboard {
  if (valor === normal) return { valor, frase: escreverFrase('Igual', ' ao normal para este horário') };
  const sentido = valor > normal ? 'a mais' : 'a menos';
  return {
    valor,
    frase: escreverFrase(
      `${formatarNumero(Math.abs(valor - normal))} ${sentido}`,
      ' que o normal para este horário',
      'movimento',
    ),
  };
}

export function contarParadas(encomendas: readonly { diasParada: number }[]): number {
  return encomendas.filter(({ diasParada }) => diasParada >= DIAS_PARA_DESTACAR_ENCOMENDA).length;
}

export function resumirPendentes(encomendas: readonly { diasParada: number }[]): NumeroDoDashboard {
  const valor = encomendas.length;
  const paradas = contarParadas(encomendas);
  const prazo = ` há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais`;
  if (valor === 0) return { valor, frase: escreverFrase('Tudo entregue', '', 'melhora') };
  if (paradas === 0) return { valor, frase: escreverFrase('Nenhuma', ` espera${prazo}`) };
  return {
    valor,
    frase: escreverFrase(`${formatarNumero(paradas)} ${paradas === 1 ? 'espera' : 'esperam'}`, prazo, 'atencao'),
  };
}

function descreverRitmo(total: number, dias: number): string {
  if (total >= dias) return `${formatarNumero(Math.round(total / dias))} por dia`;
  const intervalo = Math.round(dias / total);
  return intervalo === 1 ? '1 por dia' : `1 a cada ${intervalo} dias`;
}

function descreverDiaDaUltima(dataHora: string, agora: string): string {
  const atras = diasEntre(dataHora, agora);
  if (atras === 0) return 'hoje';
  return atras === 1 ? 'ontem' : `em ${formatarDiaMes(dataHora)}`;
}

export function resumirNegadas(
  {
    entradasPorDia,
    negadasEm,
    periodoAnterior: anterior,
  }: Pick<DashboardResponseDTO, 'entradasPorDia' | 'negadasEm' | 'periodoAnterior'>,
  agora: string,
): NumeroDoDashboard {
  const valor = negadasEm.length;
  const dias = entradasPorDia.length;
  if (anterior) {
    if (valor === anterior.negadas) return { valor, frase: escreverFrase('Igual', igualarComAntes(dias)) };
    const subiu = valor > anterior.negadas;
    const diferenca = formatarNumero(Math.abs(valor - anterior.negadas));
    return {
      valor,
      frase: escreverFrase(
        `${diferenca} ${subiu ? 'a mais' : 'a menos'}`,
        compararComAntes(dias),
        subiu ? 'alerta' : 'melhora',
      ),
    };
  }
  const [ultima] = negadasEm;
  if (!ultima) return { valor, frase: escreverFrase('Nenhuma', ' no período', 'melhora') };
  return {
    valor,
    frase: escreverFrase(
      descreverRitmo(valor, dias),
      `. A última foi ${descreverDiaDaUltima(ultima, agora)}`,
      'neutro',
      'Cerca de ',
    ),
  };
}
