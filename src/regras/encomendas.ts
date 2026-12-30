import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { diasEntre, formatarDiaPorExtenso } from '@/utils/datas';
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
  return `${dias <= 0 ? 'Menos de 1 dia' : descreverEspera(dias)} na portaria`;
}

export const VOLUMES_MAXIMOS = 99;
export const TAMANHO_MAXIMO_DA_DESCRICAO = 60;

const TIPOS_DE_VOLUME = ['caixa', 'pacote', 'envelope', 'sacola'];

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
  const tipo = TIPOS_DE_VOLUME.find((nome) => [nome, `${nome}s`].includes(normalizarTexto(texto)));
  const contagem = `${volumes} ${tipo ?? 'volume'}${volumes === 1 ? '' : 's'}`;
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
  return ['Hoje', 'Ontem'][diasEntre(data, agora)] ?? formatarDiaPorExtenso(data);
}

export function agruparPorDia(retiradas: RetiradaResponseDTO[], agora: string): DiaDeRetiradas[] {
  const dias = [...new Set(retiradas.map(({ retiradaEm }) => retiradaEm.slice(0, 10)))];
  return dias.map((dia) => ({
    dia,
    titulo: nomearDia(dia, agora),
    itens: retiradas.filter(({ retiradaEm }) => retiradaEm.startsWith(dia)),
  }));
}

interface QuemPodiaRetirar {
  nome: string;
  detalhe: string;
  retirou: boolean;
}

export function listarQuemPodiaRetirar(
  { destinatario, retiradaPor }: Pick<RetiradaResponseDTO, 'destinatario' | 'retiradaPor'>,
  moradores: MoradorResponseDTO[],
): QuemPodiaRetirar[] {
  const pessoas = [...moradores]
    .sort((a, b) => Number(b.nome === destinatario) - Number(a.nome === destinatario))
    .map(({ nome }) => {
      const retirou = nome === retiradaPor;
      const detalhe = nome === destinatario ? 'Nome na encomenda' : 'Mora na unidade';
      return { nome, detalhe: retirou ? 'Retirou' : detalhe, retirou };
    });
  if (pessoas.some(({ retirou }) => retirou)) return pessoas;
  return [...pessoas, { nome: retiradaPor, detalhe: 'Outra pessoa, retirou', retirou: true }];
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
