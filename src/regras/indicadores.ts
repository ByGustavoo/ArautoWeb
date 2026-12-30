import type { DashboardResponseDTO, EntradasPorDiaResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import { diasEntre, formatarDiaMes, formatarDiaPorExtenso, formatarHora, somarDias } from '@/utils/datas';
import { formatarNumero } from '@/utils/formatarNumero';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from './encomendas';
import { descreverNegadasDeHoje, primeiroDiaDoHistorico, somarEntradas } from './movimentoNoPeriodo';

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

export type TomDoSelo = 'movimento' | 'atencao' | 'alerta' | 'melhora' | 'neutro';

export interface SeloDoNumero {
  tom: TomDoSelo;
  icone: 'sobe' | 'desce' | 'igual' | 'relogio';
  texto: string;
  leitura: string;
}

interface Tons {
  sobe: TomDoSelo;
  desce: TomDoSelo;
}

const TONS_DO_MOVIMENTO: Tons = { sobe: 'movimento', desce: 'movimento' };
const TONS_DAS_NEGADAS: Tons = { sobe: 'alerta', desce: 'melhora' };

export function compararNumeros(
  atual: number,
  referencia: number,
  tons: Tons,
  escrever: (diferenca: number) => string = formatarNumero,
): SeloDoNumero {
  if (atual === referencia) return { tom: 'neutro', icone: 'igual', texto: 'Igual', leitura: '' };
  const sentido = atual > referencia ? 'sobe' : 'desce';
  return {
    tom: tons[sentido],
    icone: sentido,
    texto: escrever(Math.abs(atual - referencia)),
    leitura: sentido === 'sobe' ? 'a mais' : 'a menos',
  };
}

function escreverPorcentagem(diferenca: number, referencia: number): string {
  const porcentagem = Math.round((diferenca / referencia) * 100);
  return porcentagem === 0 ? '< 1%' : `${formatarNumero(porcentagem)}%`;
}

function descreverReferencia(total: number): string {
  if (total === 0) return 'não houve nenhuma';
  return `${total === 1 ? 'foi' : 'foram'} ${formatarNumero(total)}`;
}

function nomearDiasAnteriores(dias: number): string {
  return dias === 1 ? 'No dia anterior' : `Nos ${dias} dias anteriores`;
}

export interface NumeroDoDashboard {
  rotulo: string;
  valor: string;
  detalhe: string;
  selo: SeloDoNumero | null;
}

export function resumirPeriodo({
  entradasPorDia,
  periodoAnterior: anterior,
}: Pick<DashboardResponseDTO, 'entradasPorDia' | 'periodoAnterior'>): NumeroDoDashboard {
  const { visitantes, entregadores, total } = somarEntradas(entradasPorDia);
  const numero = { rotulo: 'Entradas no período', valor: formatarNumero(total) };
  if (!anterior) {
    const detalhe = `${formatarNumero(visitantes)} visitantes e ${formatarNumero(entregadores)} entregadores`;
    return { ...numero, detalhe, selo: null };
  }
  const { entradas } = anterior;
  return {
    ...numero,
    detalhe: `${nomearDiasAnteriores(entradasPorDia.length)} ${descreverReferencia(entradas)}`,
    selo: entradas
      ? compararNumeros(total, entradas, TONS_DO_MOVIMENTO, (diferenca) => escreverPorcentagem(diferenca, entradas))
      : null,
  };
}

export function resumirHoje(
  { entradasDeHoje, normalAteEstaHora }: Pick<DashboardResponseDTO, 'entradasDeHoje' | 'normalAteEstaHora'>,
  agora: string,
): NumeroDoDashboard {
  return {
    rotulo: 'Entradas hoje',
    valor: formatarNumero(entradasDeHoje),
    detalhe: `O normal até ${formatarHora(agora)} é ${formatarNumero(normalAteEstaHora)}`,
    selo: compararNumeros(entradasDeHoje, normalAteEstaHora, TONS_DO_MOVIMENTO),
  };
}

export function contarParadas(encomendas: readonly { diasParada: number }[]): number {
  return encomendas.filter(({ diasParada }) => diasParada >= DIAS_PARA_DESTACAR_ENCOMENDA).length;
}

export function resumirPendentes(encomendas: readonly { diasParada: number }[]): NumeroDoDashboard {
  const paradas = contarParadas(encomendas);
  const prazo = `há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais`;
  return {
    rotulo: 'Encomendas pendentes',
    valor: formatarNumero(encomendas.length),
    detalhe: paradas ? `${paradas === 1 ? 'Parada' : 'Paradas'} ${prazo}` : `Nenhuma ${prazo}`,
    selo: paradas
      ? {
          tom: 'atencao',
          icone: 'relogio',
          texto: `${formatarNumero(paradas)} ${paradas === 1 ? 'parada' : 'paradas'}`,
          leitura: '',
        }
      : null,
  };
}

export function resumirNegadas(
  {
    entradasPorDia,
    entradasNegadas,
    negadasDeHoje,
    periodoAnterior: anterior,
  }: Pick<DashboardResponseDTO, 'entradasPorDia' | 'entradasNegadas' | 'negadasDeHoje' | 'periodoAnterior'>,
  agora: string,
): NumeroDoDashboard {
  const incluiHoje = entradasPorDia.at(-1)?.dia === agora.slice(0, 10);
  const numero = { rotulo: 'Entradas negadas', valor: formatarNumero(entradasNegadas) };
  if (!anterior) {
    const detalhe = incluiHoje ? descreverNegadasDeHoje(negadasDeHoje) : 'No período escolhido';
    return { ...numero, detalhe, selo: null };
  }
  const deHoje = incluiHoje ? `. Hoje, ${negadasDeHoje.total || 'nenhuma'}` : '';
  return {
    ...numero,
    detalhe: `No período anterior ${descreverReferencia(anterior.negadas)}${deHoje}`,
    selo: compararNumeros(entradasNegadas, anterior.negadas, TONS_DAS_NEGADAS),
  };
}
