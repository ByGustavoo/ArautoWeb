import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { AutorizacaoResponseDTO, EncomendaResponseDTO, RecadoResponseDTO } from '@/types/dto/portaria';
import type {
  AcaoResponseDTO,
  MudancaImportadaResponseDTO,
  TipoDeAcao,
  UsuarioDoRegistroResponseDTO,
} from '@/types/dto/registroDeAcoes';
import type { Unidade } from '@/types/unidade';
import { diasEntre, formatarData, formatarDiaMes, formatarHora } from '@/utils/datas';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { nomeCombina, placaCombina } from './buscaDePessoas';
import { descreverVolumes } from './encomendas';
import { unidadeCombina } from './filtroDeUnidades';

export const PERIODOS_DO_REGISTRO = [1, 2, 7, 30] as const;
export const PERIODO_PADRAO_DO_REGISTRO = 2;

export type FiltroDeAcoes = 'TUDO' | 'ENTRADAS' | 'ENCOMENDAS' | 'AUTORIZACOES' | 'CADASTRO' | 'TURNO';

const TIPOS_DO_FILTRO: Record<Exclude<FiltroDeAcoes, 'TUDO'>, TipoDeAcao[]> = {
  ENTRADAS: ['ENTRADA'],
  ENCOMENDAS: ['ENCOMENDA'],
  AUTORIZACOES: ['AUTORIZACAO', 'BLOQUEIO'],
  CADASTRO: ['CADASTRO'],
  TURNO: ['TURNO'],
};

export const NOME_DO_TIPO: Record<TipoDeAcao, string> = {
  ENTRADA: 'Entrada',
  ENCOMENDA: 'Encomenda',
  AUTORIZACAO: 'Autorização',
  BLOQUEIO: 'Bloqueio',
  CADASTRO: 'Cadastro',
  TURNO: 'Turno',
};

interface Autoria {
  por: string;
  em: string;
}

export interface AcaoEmUnidade extends Autoria {
  unidade: Unidade;
  acao: string;
  alvo: string | null;
}

export interface AcaoEmUsuario extends Autoria {
  acao: string;
  alvo: string | null;
}

export interface NomeDoCondominio extends Autoria {
  antigo: string;
  novo: string;
}

export interface Importacao extends Autoria {
  arquivo: string;
  mudancas: MudancaImportadaResponseDTO[];
}

export interface EdicaoDeAutorizacao extends Autoria {
  antes: AutorizacaoResponseDTO;
}

type RecadoGuardado = Pick<RecadoResponseDTO, 'id' | 'autor' | 'dataHora'> & { resolucao: Autoria | null };

export interface FontesDoRegistro {
  autorizacoes: readonly AutorizacaoResponseDTO[];
  edicoes: readonly EdicaoDeAutorizacao[];
  cancelamentos: readonly (Autoria & { autorizacao: AutorizacaoResponseDTO })[];
  bloqueios: readonly BloqueioResponseDTO[];
  desbloqueios: readonly (Autoria & { bloqueio: BloqueioResponseDTO })[];
  acoesEmUnidades: readonly AcaoEmUnidade[];
  acoesEmUsuarios: readonly AcaoEmUsuario[];
  nomesDoCondominio: readonly NomeDoCondominio[];
  importacoes: readonly Importacao[];
  encomendas: readonly EncomendaResponseDTO[];
  retiradas: readonly RetiradaResponseDTO[];
  entradas: readonly RegistroDeEntradaResponseDTO[];
  recados: readonly RecadoGuardado[];
  reaberturas: readonly (Autoria & { idRecado: number; resolucao: Autoria })[];
  trocasDeTurno: readonly (Autoria & { de: string | null; para: string })[];
}

type NovaAcao = Autoria & Pick<AcaoResponseDTO, 'id' | 'tipo' | 'descricao' | 'alvo'> & Partial<AcaoResponseDTO>;

const criar = (acao: NovaAcao): AcaoResponseDTO => ({
  unidade: null,
  pessoas: [],
  placas: [],
  importacao: null,
  ...acao,
});

const porId = <Item extends { id: number }>(itens: readonly Item[]) => [...itens].sort((a, b) => a.id - b.id);
const semVazios = (textos: (string | null)[]) => textos.filter((texto): texto is string => Boolean(texto));
const PLACA_NO_TEXTO = /\b[A-Z]{3}-?\d[A-Z0-9]\d{2}\b/g;
const placasDoTexto = (texto: string | null): string[] => texto?.match(PLACA_NO_TEXTO) ?? [];

function acoesDasAutorizacoes({ autorizacoes, edicoes, cancelamentos }: FontesDoRegistro): AcaoResponseDTO[] {
  const daAutorizacao = ({ nome, placa, unidade, quemPediu }: AutorizacaoResponseDTO) => ({
    tipo: 'AUTORIZACAO' as const,
    alvo: nome,
    unidade,
    pessoas: [nome, quemPediu],
    placas: semVazios([placa]),
  });
  const todas = porId([...autorizacoes, ...cancelamentos.map(({ autorizacao }) => autorizacao)]);
  return [
    ...todas.map((autorizacao) => {
      const original = edicoes.find(({ antes }) => antes.id === autorizacao.id)?.antes ?? autorizacao;
      return criar({
        ...daAutorizacao(original),
        id: `autorizacao-${original.id}`,
        por: original.registradaPor,
        em: original.registradaEm,
        descricao: 'Autorizou',
      });
    }),
    ...edicoes.map(({ antes, por, em }, indice) =>
      criar({ ...daAutorizacao(antes), id: `edicao-${indice}`, por, em, descricao: 'Editou a autorização de' }),
    ),
    ...cancelamentos.map(({ autorizacao, por, em }) =>
      criar({
        ...daAutorizacao(autorizacao),
        id: `cancelamento-${autorizacao.id}`,
        por,
        em,
        descricao: 'Cancelou a autorização de',
      }),
    ),
  ];
}

function acoesDosBloqueios({ bloqueios, desbloqueios }: FontesDoRegistro): AcaoResponseDTO[] {
  const doBloqueio = ({ nome, placa }: BloqueioResponseDTO, verbo: string) => ({
    tipo: 'BLOQUEIO' as const,
    descricao: nome ? verbo : `${verbo} a placa`,
    alvo: nome ?? placa,
    pessoas: semVazios([nome]),
    placas: semVazios([placa]),
  });
  const todos = porId([...bloqueios, ...desbloqueios.map(({ bloqueio }) => bloqueio)]);
  return [
    ...todos.map((bloqueio) =>
      criar({
        ...doBloqueio(bloqueio, 'Bloqueou'),
        id: `bloqueio-${bloqueio.id}`,
        por: bloqueio.bloqueadoPor.split(', ')[0] ?? bloqueio.bloqueadoPor,
        em: bloqueio.bloqueadoEm,
      }),
    ),
    ...desbloqueios.map(({ bloqueio, por, em }) =>
      criar({ ...doBloqueio(bloqueio, 'Desbloqueou'), id: `desbloqueio-${bloqueio.id}`, por, em }),
    ),
  ];
}

function acoesDoCadastro({
  acoesEmUnidades,
  acoesEmUsuarios,
  nomesDoCondominio,
  importacoes,
}: FontesDoRegistro): AcaoResponseDTO[] {
  return [
    ...acoesEmUnidades.map(({ unidade, acao, alvo, por, em }, indice) => {
      const placas = placasDoTexto(alvo);
      return criar({
        id: `cadastro-${indice}`,
        por,
        em,
        tipo: 'CADASTRO',
        descricao: acao,
        alvo,
        unidade,
        placas,
        pessoas: placas.length > 0 ? [] : semVazios([alvo]),
      });
    }),
    ...acoesEmUsuarios.map(({ acao, alvo, por, em }, indice) =>
      criar({ id: `usuario-${indice}`, por, em, tipo: 'CADASTRO', descricao: acao, alvo, pessoas: semVazios([alvo]) }),
    ),
    ...nomesDoCondominio.map(({ antigo, novo, por, em }, indice) =>
      criar({
        id: `condominio-${indice}`,
        por,
        em,
        tipo: 'CADASTRO',
        descricao: `Mudou o nome do condomínio de ${antigo} para`,
        alvo: novo,
        pessoas: [novo, antigo],
      }),
    ),
    ...importacoes.map(({ arquivo, mudancas, por, em }, indice) =>
      criar({
        id: `importacao-${indice}`,
        por,
        em,
        tipo: 'CADASTRO',
        descricao: 'Importou',
        alvo: arquivo,
        pessoas: mudancas.map(({ nome }) => nome),
        placas: mudancas.flatMap(({ mudanca }) => placasDoTexto(mudanca)),
        importacao: { arquivo, mudancas },
      }),
    ),
  ];
}

function acoesDasEncomendas({ encomendas, retiradas }: FontesDoRegistro): AcaoResponseDTO[] {
  return [
    ...porId([...encomendas, ...retiradas]).map((encomenda) =>
      criar({
        id: `chegada-${encomenda.id}`,
        por: encomenda.recebidaPor,
        em: encomenda.chegada,
        tipo: 'ENCOMENDA',
        descricao: `Registrou ${descreverVolumes(encomenda)} para`,
        alvo: encomenda.destinatario,
        unidade: encomenda.unidade,
        pessoas: [encomenda.destinatario],
      }),
    ),
    ...[...retiradas].reverse().map((retirada) =>
      criar({
        id: `retirada-${retirada.id}`,
        por: retirada.entreguePor,
        em: retirada.retiradaEm,
        tipo: 'ENCOMENDA',
        descricao: `Entregou ${descreverVolumes(retirada)} a`,
        alvo: retirada.retiradaPor,
        unidade: retirada.unidade,
        pessoas: [retirada.retiradaPor, retirada.destinatario],
      }),
    ),
  ];
}

function acoesDasEntradas({ entradas }: FontesDoRegistro): AcaoResponseDTO[] {
  return [...entradas].reverse().flatMap(({ id, nome, placa, unidade, dataHora, situacao, porteiro, anulacao }) => {
    const daEntrada = { tipo: 'ENTRADA' as const, alvo: nome, unidade, pessoas: [nome], placas: semVazios([placa]) };
    const registro = criar({
      ...daEntrada,
      id: `entrada-${id}`,
      por: porteiro,
      em: dataHora,
      descricao: situacao === 'NEGADA' ? 'Negou a entrada de' : 'Registrou a entrada de',
    });
    if (!anulacao) return [registro];
    return [registro, criar({ ...daEntrada, ...anulacao, id: `anulacao-${id}`, descricao: 'Anulou a entrada de' })];
  });
}

function acoesDoTurno({ recados, reaberturas, trocasDeTurno }: FontesDoRegistro): AcaoResponseDTO[] {
  const autorDo = (idRecado: number) => recados.find(({ id }) => id === idRecado)?.autor ?? null;
  const noRecado = (autor: string | null, verbo: string) => ({
    tipo: 'TURNO' as const,
    descricao: autor ? `${verbo} o recado de` : `${verbo} um recado`,
    alvo: autor,
    pessoas: semVazios([autor]),
  });
  return [
    ...porId(recados).flatMap(({ id, autor, dataHora }) =>
      autor
        ? [
            criar({
              id: `recado-${id}`,
              por: autor,
              em: dataHora,
              tipo: 'TURNO',
              descricao: 'Deixou um recado para',
              alvo: 'o próximo turno',
            }),
          ]
        : [],
    ),
    ...reaberturas.flatMap(({ idRecado, resolucao, por, em }, indice) => [
      criar({ ...noRecado(autorDo(idRecado), 'Resolveu'), ...resolucao, id: `resolucao-anterior-${indice}` }),
      criar({ ...noRecado(autorDo(idRecado), 'Reabriu'), id: `reabertura-${indice}`, por, em }),
    ]),
    ...porId(recados).flatMap(({ id, autor, resolucao }) =>
      resolucao ? [criar({ ...noRecado(autor, 'Resolveu'), ...resolucao, id: `resolucao-${id}` })] : [],
    ),
    ...trocasDeTurno.map(({ de, para, por, em }, indice) => {
      const passou = por !== para;
      const alvo = passou ? para : de;
      const assumiu = de ? 'Assumiu a portaria no lugar de' : 'Assumiu a portaria';
      return criar({
        id: `turno-${indice}`,
        por,
        em,
        tipo: 'TURNO',
        descricao: passou ? 'Passou o turno para' : assumiu,
        alvo,
        pessoas: semVazios([alvo]),
      });
    }),
  ];
}

export function montarAcoes(fontes: FontesDoRegistro): AcaoResponseDTO[] {
  return [
    ...acoesDasAutorizacoes(fontes),
    ...acoesDosBloqueios(fontes),
    ...acoesDoCadastro(fontes),
    ...acoesDasEncomendas(fontes),
    ...acoesDasEntradas(fontes),
    ...acoesDoTurno(fontes),
  ]
    .reverse()
    .sort((a, b) => b.em.localeCompare(a.em));
}

function acaoCombina({ por, pessoas, placas, unidade, importacao }: AcaoResponseDTO, texto: string): boolean {
  const unidades = importacao ? importacao.mudancas.map((mudanca) => mudanca.unidade) : unidade ? [unidade] : [];
  return (
    [por, ...pessoas].some((nome) => nomeCombina(nome, texto)) ||
    placas.some((placa) => placaCombina(placa, texto)) ||
    unidades.some((destino) => unidadeCombina(destino, texto))
  );
}

export interface FiltrosDoRegistro {
  filtro: FiltroDeAcoes;
  usuario: string | null;
  busca: string;
}

export function filtrarAcoes(
  acoes: readonly AcaoResponseDTO[],
  { filtro, usuario, busca }: FiltrosDoRegistro,
): AcaoResponseDTO[] {
  const texto = normalizarTexto(busca);
  return acoes.filter(
    (acao) =>
      (filtro === 'TUDO' || TIPOS_DO_FILTRO[filtro].includes(acao.tipo)) &&
      (!usuario || acao.por === usuario) &&
      (!texto || acaoCombina(acao, texto)),
  );
}

export function descreverQuando(em: string, agora: string): string {
  const mesmoAno = em.slice(0, 4) === agora.slice(0, 4);
  const dia = ['Hoje', 'Ontem'][diasEntre(em, agora)] ?? (mesmoAno ? formatarDiaMes(em) : formatarData(em));
  return `${dia}, ${formatarHora(em)}`;
}

export function contarMudancas(total: number): string {
  return `${total} ${total === 1 ? 'mudança' : 'mudanças'}`;
}

export function nomearPeriodo(dias: number): string {
  return { 1: 'Hoje', 2: 'Hoje e ontem' }[dias] ?? `${dias} dias`;
}

export function descreverCargo({ cargo, ativo }: UsuarioDoRegistroResponseDTO): string {
  return ativo ? cargo : `${cargo}, desativado`;
}
