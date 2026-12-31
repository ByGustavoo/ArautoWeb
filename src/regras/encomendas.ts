import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { diasEntre, formatarDiaMes, formatarDiaPorExtenso } from '@/utils/datas';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { nomeCombina } from './buscaDePessoas';
import { pessoaEscolhida } from './escolhaDePessoa';
import type { EscolhaDePessoa } from './escolhaDePessoa';
import { unidadeCombina } from './filtroDeUnidades';

export const DIAS_PARA_DESTACAR_ENCOMENDA = 7;

export const DIAS_PARA_ALERTAR_ENCOMENDA = 15;

export type NivelDaEspera = 'tranquila' | 'atencao' | 'alerta';

export function nivelDaEspera(dias: number): NivelDaEspera {
  if (dias >= DIAS_PARA_ALERTAR_ENCOMENDA) return 'alerta';
  return dias >= DIAS_PARA_DESTACAR_ENCOMENDA ? 'atencao' : 'tranquila';
}

export function estaParada(chegada: string, agora: string): boolean {
  return diasEntre(chegada, agora) >= DIAS_PARA_DESTACAR_ENCOMENDA;
}

export function descreverEspera(dias: number): string {
  if (dias <= 0) return 'hoje';
  return dias === 1 ? '1 dia' : `${dias} dias`;
}

export function descreverPermanencia(dias: number): string {
  return dias <= 0 ? 'Menos de 1 dia' : descreverEspera(dias);
}

export function descreverSituacaoNaPortaria(dias: number): string {
  if (dias <= 0) return 'Chegou hoje';
  return dias >= DIAS_PARA_DESTACAR_ENCOMENDA ? `Parada há ${dias} dias` : `Há ${descreverEspera(dias)} na portaria`;
}

export function descreverMaisAntiga({ id, diasParada }: { id: number; diasParada: number }, pendentes: { id: number }[]): string {
  const situacao = pendentes[0]?.id === id ? 'A que espera há mais tempo' : 'A mais antiga da lista';
  return `${situacao}: ${diasParada <= 0 ? 'chegou hoje' : descreverEspera(diasParada)}`;
}

type GrupoDaEspera = 'PARADAS' | 'ULTIMOS_DIAS' | 'HOJE';

export type FiltroDePendentes = 'TODAS' | GrupoDaEspera;

export const TITULOS_DA_ESPERA: Record<GrupoDaEspera, string> = {
  PARADAS: 'Paradas',
  ULTIMOS_DIAS: 'Últimos dias',
  HOJE: 'Hoje',
};

const ORDEM_DA_ESPERA: GrupoDaEspera[] = ['PARADAS', 'ULTIMOS_DIAS', 'HOJE'];

export function grupoDaEspera(dias: number): GrupoDaEspera {
  if (dias <= 0) return 'HOJE';
  return dias >= DIAS_PARA_DESTACAR_ENCOMENDA ? 'PARADAS' : 'ULTIMOS_DIAS';
}

export function agruparPorEspera<T extends { diasParada: number }>(
  encomendas: T[],
): { grupo: GrupoDaEspera; titulo: string; itens: T[] }[] {
  return ORDEM_DA_ESPERA.map((grupo) => ({
    grupo,
    titulo: TITULOS_DA_ESPERA[grupo],
    itens: encomendas.filter(({ diasParada }) => grupoDaEspera(diasParada) === grupo),
  })).filter(({ itens }) => itens.length > 0);
}

export type TomDaEncomenda = 'atrasada' | 'parada' | 'recente' | 'hoje' | 'entregue';

export function tomDaEspera(dias: number): TomDaEncomenda {
  if (dias <= 0) return 'hoje';
  return ({ tranquila: 'recente', atencao: 'parada', alerta: 'atrasada' } as const)[nivelDaEspera(dias)];
}

export function resumirPendentes(pendentes: { diasParada: number }[]): string {
  const total = pendentes.length;
  const paradas = pendentes.filter(({ diasParada }) => grupoDaEspera(diasParada) === 'PARADAS').length;
  if (total === 0) return 'Nenhuma encomenda para retirar';
  if (paradas === 0) return `${total} para retirar`;
  const quantas = total === 1 ? 'parada' : `${paradas} delas ${paradas === 1 ? 'parada' : 'paradas'}`;
  return `${total} para retirar, ${quantas} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais`;
}

export const VOLUMES_MAXIMOS = 99;
export const TAMANHO_MAXIMO_DA_DESCRICAO = 60;

export const TIPOS_DE_VOLUME = ['caixa', 'pacote', 'envelope', 'sacola'] as const;

export type TipoDeVolume = (typeof TIPOS_DE_VOLUME)[number];

export function tipoDoVolume(descricao: string | null): TipoDeVolume | null {
  const texto = normalizarTexto(descricao?.trim() ?? '');
  return TIPOS_DE_VOLUME.find((nome) => [nome, `${nome}s`].includes(texto)) ?? null;
}

const DA_TRANSPORTADORA: Record<string, string> = {
  'Mercado Livre': 'do Mercado Livre',
  Correios: 'dos Correios',
  Amazon: 'da Amazon',
  Shopee: 'da Shopee',
  Jadlog: 'da Jadlog',
};

type Conteudo = Pick<EncomendaResponseDTO, 'volumes' | 'descricao'>;

export function descreverVolumes({ volumes, descricao }: Conteudo): string {
  const texto = descricao?.trim() ?? '';
  const tipo = tipoDoVolume(descricao);
  const contagem = `${volumes} ${tipo ?? 'pacote'}${volumes === 1 ? '' : 's'}`;
  return texto && !tipo ? `${contagem} (${texto})` : contagem;
}

export function descreverEncomenda(encomenda: Conteudo & Pick<EncomendaResponseDTO, 'transportadora'>): string {
  const { transportadora } = encomenda;
  const origem = transportadora ? ` ${DA_TRANSPORTADORA[transportadora] ?? `de ${transportadora}`}` : '';
  return `${descreverVolumes(encomenda)}${origem}`;
}

export function encomendaCombina(encomenda: EncomendaResponseDTO, texto: string): boolean {
  const procurado = normalizarTexto(texto);
  if (!procurado) return true;
  return (
    unidadeCombina(encomenda.unidade, procurado) ||
    nomeCombina(encomenda.destinatario, procurado) ||
    normalizarTexto(encomenda.transportadora ?? '').includes(procurado)
  );
}

export function retiradaCombina(retirada: RetiradaResponseDTO, texto: string): boolean {
  return encomendaCombina(retirada, texto) || nomeCombina(retirada.retiradaPor, normalizarTexto(texto));
}

interface DiaDeRetiradas {
  dia: string;
  titulo: string;
  itens: RetiradaResponseDTO[];
}

function nomearDia(data: string, agora: string): string {
  const [semana] = formatarDiaPorExtenso(data).split(',');
  return ['Hoje', 'Ontem'][diasEntre(data, agora)] ?? `${semana}, ${formatarDiaMes(data)}`;
}

export function agruparPorDia(retiradas: RetiradaResponseDTO[], agora: string): DiaDeRetiradas[] {
  const dias = [...new Set(retiradas.map(({ retiradaEm }) => retiradaEm.slice(0, 10)))];
  return dias.map((dia) => ({
    dia,
    titulo: nomearDia(dia, agora),
    itens: retiradas.filter(({ retiradaEm }) => retiradaEm.startsWith(dia)),
  }));
}

export type FiltroDeRetiradas = 'TODAS' | 'HOJE' | 'ONTEM' | 'ANTERIORES';

export function retiradaNoFiltro(
  { retiradaEm }: Pick<RetiradaResponseDTO, 'retiradaEm'>,
  filtro: FiltroDeRetiradas,
  agora: string,
): boolean {
  if (filtro === 'TODAS') return true;
  return filtro === ((['HOJE', 'ONTEM'] as const)[diasEntre(retiradaEm, agora)] ?? 'ANTERIORES');
}

export function resumirRetiradas(retiradas: Pick<RetiradaResponseDTO, 'retiradaEm'>[], agora: string): string {
  const maisAntiga = retiradas.at(-1);
  if (!maisAntiga) return 'Nenhuma retirada ainda';
  const total = retiradas.length;
  const deHoje = retiradas.filter((retirada) => retiradaNoFiltro(retirada, 'HOJE', agora)).length;
  if (deHoje === total) return total === 1 ? '1 retirada hoje' : `${total} retiradas hoje`;
  const desde = `${total} ${total === 1 ? 'retirada' : 'retiradas'} desde ${formatarDiaMes(maisAntiga.retiradaEm)}`;
  return deHoje === 0 ? desde : `${desde}, ${deHoje} delas hoje`;
}

export function descreverQuemRetirou(
  { destinatario, retiradaPor }: Pick<RetiradaResponseDTO, 'destinatario' | 'retiradaPor'>,
  moradores: MoradorResponseDTO[],
): string {
  if (retiradaPor === destinatario) return 'Nome na encomenda';
  return moradores.some(({ nome }) => nome === retiradaPor) ? 'Mora na unidade' : 'Outra pessoa';
}

export interface FormularioDeChegada {
  unidade: Unidade | null;
  destinatario: string;
  transportadora: string;
  volumes: number;
  descricao: string;
}

export const CHEGADA_VAZIA: FormularioDeChegada = {
  unidade: null,
  destinatario: '',
  transportadora: '',
  volumes: 1,
  descricao: '',
};

export function validarChegada({
  unidade,
  destinatario,
}: FormularioDeChegada): Partial<Record<'unidade' | 'destinatario', string>> {
  return {
    ...(unidade ? {} : { unidade: 'Escolha a unidade.' }),
    ...(destinatario.trim() ? {} : { destinatario: 'Informe o destinatário.' }),
  };
}

export function validarQuemRetirou(escolha: EscolhaDePessoa): string | null {
  if (pessoaEscolhida(escolha)) return null;
  return escolha.outraPessoa ? 'Digite o nome de quem está retirando.' : 'Marque quem está retirando.';
}
