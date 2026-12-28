import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, ValidadeAutorizacao } from '@/types/dto/portaria';
import type { AutorizarRequestDTO, BloquearRequestDTO, BloqueioDetalhadoResponseDTO } from '@/types/dto/regrasDeAcesso';
import type { Unidade } from '@/types/unidade';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarDiaMes, formatarHora, somarDias } from '@/utils/datas';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { formatarPlaca, placaValida } from '@/utils/placas';
import { nomeCombina, placaCombina } from './buscaDePessoas';
import { unidadeCombina } from './filtroDeUnidades';
import { valeEm } from './statusDaConsulta';

export const DIAS_A_FRENTE = 365;
export const OUTRO_MOTIVO = 'Outro';
export const MOTIVOS_DE_BLOQUEIO = [
  'Ameaça ou agressão',
  'Vendas sem autorização',
  'Uso de vaga',
  'Documento falso',
  OUTRO_MOTIVO,
];

const DIAS_DA_SEMANA = 7;
const NOMES_DOS_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const DIAS_MASCULINOS = [0, 6];

export type RegraDeAcesso =
  | { tipo: 'BLOQUEIO'; bloqueio: BloqueioDetalhadoResponseDTO }
  | { tipo: 'AUTORIZACAO'; autorizacao: AutorizacaoResponseDTO };

export type FiltroDeRegras = 'TODOS' | 'VALEM_HOJE' | 'PROXIMOS' | 'BLOQUEADOS';

const listar = (itens: string[]) => new Intl.ListFormat('pt-BR').format(itens);
const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
const semQuebra = (texto: string) => texto.replaceAll(' ', '\u00a0');

export function jaTerminou(validade: ValidadeAutorizacao, hoje: string): boolean {
  if (validade.tipo === 'UM_DIA') return validade.dia < hoje;
  return validade.tipo === 'PERIODO' && validade.fim < hoje;
}

export function proximoDia(validade: ValidadeAutorizacao, hoje: string): string | null {
  if (jaTerminou(validade, hoje)) return null;
  if (validade.tipo === 'UM_DIA') return validade.dia;
  if (validade.tipo === 'PERIODO') return validade.inicio > hoje ? validade.inicio : hoje;
  const dias = Array.from({ length: DIAS_DA_SEMANA }, (_, indice) => somarDias(hoje, indice));
  return dias.find((dia) => valeEm(validade, dia)) ?? null;
}

export function ordenarRegras(
  bloqueios: BloqueioDetalhadoResponseDTO[],
  autorizacoes: AutorizacaoResponseDTO[],
  hoje: string,
): RegraDeAcesso[] {
  const momento = ({ validade, entrouEm }: AutorizacaoResponseDTO) => {
    const dia = proximoDia(validade, hoje) ?? '';
    return `${dia}${dia === hoje && entrouEm ? '-entrou' : ''}`;
  };
  return [
    ...bloqueios.map((bloqueio) => ({ tipo: 'BLOQUEIO' as const, bloqueio })),
    ...[...autorizacoes]
      .sort((a, b) => momento(a).localeCompare(momento(b)))
      .map((autorizacao) => ({ tipo: 'AUTORIZACAO' as const, autorizacao })),
  ];
}

function passaNoFiltro(regra: RegraDeAcesso, filtro: FiltroDeRegras, hoje: string): boolean {
  if (filtro === 'TODOS') return true;
  if (regra.tipo === 'BLOQUEIO') return filtro === 'BLOQUEADOS';
  return filtro === (valeEm(regra.autorizacao.validade, hoje) ? 'VALEM_HOJE' : 'PROXIMOS');
}

export function filtrarRegras(regras: RegraDeAcesso[], filtro: FiltroDeRegras, hoje: string, busca = ''): RegraDeAcesso[] {
  const procurado = busca.trim();
  return regras.filter((regra) => {
    if (!passaNoFiltro(regra, filtro, hoje)) return false;
    if (!procurado) return true;
    const { nome, placa } = regra.tipo === 'BLOQUEIO' ? regra.bloqueio : regra.autorizacao;
    return (
      (nome !== null && nomeCombina(nome, procurado)) ||
      placaCombina(placa, procurado) ||
      (regra.tipo === 'AUTORIZACAO' && unidadeCombina(regra.autorizacao.unidade, procurado))
    );
  });
}

export function descreverSituacao({ validade, entrouEm }: AutorizacaoResponseDTO, hoje: string): string {
  if (valeEm(validade, hoje)) return entrouEm ? `Entrou às ${formatarHora(entrouEm)}` : 'Vale hoje';
  const dia = proximoDia(validade, hoje);
  if (!dia) return 'Terminou';
  if (validade.tipo === 'DIAS_DA_SEMANA') return `Próxima: ${formatarDiaMes(dia)}`;
  if (dia === somarDias(hoje, 1)) return 'Começa amanhã';
  return `${validade.tipo === 'UM_DIA' ? 'Vale' : 'Começa'} em ${formatarDiaMes(dia)}`;
}

export function descreverAutorizacao({ validade, quemPediu }: AutorizacaoResponseDTO, hoje: string): string {
  return `${maiuscula(descreverValidade(validade, hoje))}, pedido por ${quemPediu}`;
}

export function descreverMotivo(motivo: string): string {
  return maiuscula(motivo);
}

export function descreverAlvo({ nome, placa }: Pick<BloqueioResponseDTO, 'nome' | 'placa'>): string {
  if (nome && placa) return 'A pessoa e a placa';
  return nome ? 'A pessoa' : 'A placa';
}

function escreverDias(dias: number[]): string {
  if (dias.length === DIAS_DA_SEMANA) return 'todos os dias';
  const nomear = (grupo: number[], prefixo: string) =>
    grupo.map((dia, indice) => `${indice === 0 ? `${prefixo} ` : ''}${NOMES_DOS_DIAS[dia]}`);
  return listar([
    ...nomear(dias.filter((dia) => !DIAS_MASCULINOS.includes(dia)), 'toda'),
    ...nomear(dias.filter((dia) => DIAS_MASCULINOS.includes(dia)).reverse(), 'todo'),
  ]);
}

function escreverQuando(validade: ValidadeAutorizacao, hoje: string): string {
  if (validade.tipo === 'DIAS_DA_SEMANA') return escreverDias(validade.dias);
  if (validade.tipo === 'PERIODO') return `de ${descreverValidade(validade, hoje)}`;
  if (validade.dia === hoje) return 'só hoje';
  return validade.dia === somarDias(hoje, 1) ? `amanhã, ${formatarDiaMes(validade.dia)}` : `em ${formatarDiaMes(validade.dia)}`;
}

export function resumirAutorizacao(
  { nome, unidade, validade }: Pick<AutorizarRequestDTO, 'nome' | 'unidade' | 'validade'>,
  hoje: string,
): string {
  return `${nome} poderá entrar ${escreverQuando(validade, hoje)}, na ${semQuebra(formatarUnidade(unidade))}.`;
}

export function resumirMudanca(antes: ValidadeAutorizacao, agora: ValidadeAutorizacao, hoje: string): string | null {
  if (mesmaValidade(antes, agora)) return null;
  if (antes.tipo === 'PERIODO' && agora.tipo === 'PERIODO' && antes.inicio === agora.inicio) {
    return `Antes, valia até ${formatarDiaMes(antes.fim)}.`;
  }
  return `Antes, valia ${escreverQuando(antes, hoje)}.`;
}

function mesmaValidade(a: ValidadeAutorizacao, b: ValidadeAutorizacao): boolean {
  if (a.tipo === 'UM_DIA' && b.tipo === 'UM_DIA') return a.dia === b.dia;
  if (a.tipo === 'PERIODO' && b.tipo === 'PERIODO') return a.inicio === b.inicio && a.fim === b.fim;
  return a.tipo === 'DIAS_DA_SEMANA' && b.tipo === 'DIAS_DA_SEMANA' && a.dias.join() === b.dias.join();
}

export function mesmosDados(autorizacao: AutorizacaoResponseDTO, dados: AutorizarRequestDTO): boolean {
  return (
    autorizacao.nome === dados.nome &&
    autorizacao.placa === dados.placa &&
    autorizacao.quemPediu === dados.quemPediu &&
    chaveDaUnidade(autorizacao.unidade) === chaveDaUnidade(dados.unidade) &&
    mesmaValidade(autorizacao.validade, dados.validade)
  );
}

export interface FormularioDeAutorizacao {
  nome: string;
  placa: string;
  unidade: Unidade | null;
  quemPediu: string;
  quando: ValidadeAutorizacao['tipo'];
  dia: string;
  inicio: string;
  fim: string | null;
  dias: number[];
}

export type ErrosDaAutorizacao = Partial<Record<'nome' | 'placa' | 'unidade' | 'quemPediu' | 'fim' | 'dias', string>>;

export function autorizacaoVazia(hoje: string): FormularioDeAutorizacao {
  return { nome: '', placa: '', unidade: null, quemPediu: '', quando: 'UM_DIA', dia: hoje, inicio: hoje, fim: null, dias: [] };
}

export function preencherAutorizacao(
  { nome, placa, unidade, quemPediu, validade }: AutorizacaoResponseDTO,
  hoje: string,
): FormularioDeAutorizacao {
  return {
    ...autorizacaoVazia(hoje),
    nome,
    placa: placa ?? '',
    unidade,
    quemPediu,
    quando: validade.tipo,
    ...(validade.tipo === 'UM_DIA' && { dia: validade.dia }),
    ...(validade.tipo === 'PERIODO' && { inicio: validade.inicio, fim: validade.fim }),
    ...(validade.tipo === 'DIAS_DA_SEMANA' && { dias: validade.dias }),
  };
}

export function lerValidade({ quando, dia, inicio, fim, dias }: FormularioDeAutorizacao): ValidadeAutorizacao | null {
  if (quando === 'UM_DIA') return { tipo: 'UM_DIA', dia };
  if (quando === 'PERIODO') return fim && fim >= inicio ? { tipo: 'PERIODO', inicio, fim } : null;
  return dias.length > 0 ? { tipo: 'DIAS_DA_SEMANA', dias: [...dias].sort() } : null;
}

export function acharBloqueioDaPlaca<T extends BloqueioResponseDTO>(bloqueios: T[], placa: string | null): T | null {
  return bloqueios.find((bloqueio) => mesmaPlaca(bloqueio.placa, placa)) ?? null;
}

function validarPlaca(placa: string): string | null {
  return placa.trim() && !placaValida(placa) ? 'Use ABC-1234 ou ABC1D23.' : null;
}

export function validarAutorizacao(formulario: FormularioDeAutorizacao, bloqueios: BloqueioResponseDTO[]): ErrosDaAutorizacao {
  const { nome, placa, unidade, quemPediu, quando } = formulario;
  const erros: ErrosDaAutorizacao = {};
  if (!nome.trim()) erros.nome = 'Digite o nome.';
  if (!unidade) erros.unidade = 'Escolha uma.';
  if (unidade && !quemPediu.trim()) erros.quemPediu = 'Diga quem pediu.';
  const erroDaPlaca = validarPlaca(placa) ?? (acharBloqueioDaPlaca(bloqueios, placa) ? 'Está bloqueada.' : null);
  if (erroDaPlaca) erros.placa = erroDaPlaca;
  if (!lerValidade(formulario)) {
    if (quando === 'PERIODO') erros.fim = 'Escolha o dia.';
    else erros.dias = 'Marque pelo menos um dia.';
  }
  return erros;
}

export function montarAutorizacao(formulario: FormularioDeAutorizacao): AutorizarRequestDTO | null {
  const validade = lerValidade(formulario);
  const { nome, placa, unidade, quemPediu } = formulario;
  if (!nome.trim() || !unidade || !validade) return null;
  return {
    nome: capitalizarNome(nome),
    placa: placa.trim() ? formatarPlaca(placa) : null,
    unidade,
    quemPediu: quemPediu.trim(),
    validade,
  };
}

export interface FormularioDeBloqueio {
  nome: string;
  placa: string;
  motivo: string | null;
  detalhe: string;
}

export const BLOQUEIO_VAZIO: FormularioDeBloqueio = { nome: '', placa: '', motivo: null, detalhe: '' };

export type ErrosDoBloqueio = Partial<Record<keyof FormularioDeBloqueio, string>>;

export function validarBloqueio({ nome, placa, motivo, detalhe }: FormularioDeBloqueio, bloqueios: BloqueioResponseDTO[]): ErrosDoBloqueio {
  const erros: ErrosDoBloqueio = {};
  const temNome = nome.trim() !== '';
  const temPlaca = placa.trim() !== '';
  const erroDaPlaca = validarPlaca(placa);
  if (!temNome && !temPlaca) erros.nome = 'Digite um dos dois.';
  if (erroDaPlaca) erros.placa = erroDaPlaca;
  const nomeJaBloqueado = bloqueios.some((bloqueio) => mesmoNome(bloqueio.nome, nome));
  const placaJaBloqueada = acharBloqueioDaPlaca(bloqueios, placa) !== null;
  if (temNome && nomeJaBloqueado && (!temPlaca || placaJaBloqueada)) erros.nome = 'Já está bloqueado.';
  if (!temNome && temPlaca && placaJaBloqueada) erros.placa = 'Já está bloqueada.';
  if (!motivo) erros.motivo = 'Escolha o motivo.';
  if (motivo === OUTRO_MOTIVO && !detalhe.trim()) erros.detalhe = 'Escreva o motivo.';
  return erros;
}

export function montarBloqueio({ nome, placa, motivo, detalhe }: FormularioDeBloqueio): BloquearRequestDTO {
  const minuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1);
  const oQueAconteceu = minuscula(detalhe.trim().replace(/[.\s]+$/, ''));
  const escolhido = minuscula(motivo ?? '');
  return {
    nome: nome.trim() ? capitalizarNome(nome) : null,
    placa: placa.trim() ? formatarPlaca(placa) : null,
    motivo: motivo === OUTRO_MOTIVO ? oQueAconteceu : oQueAconteceu ? `${escolhido} (${oQueAconteceu})` : escolhido,
  };
}

export function autorizacoesAtingidas(
  autorizacoes: AutorizacaoResponseDTO[],
  nome: string | null,
  placa: string | null,
): AutorizacaoResponseDTO[] {
  return autorizacoes.filter(
    (autorizacao) => mesmoNome(autorizacao.nome, nome || null) || mesmaPlaca(autorizacao.placa, placa || null),
  );
}

export function avisarAutorizacoes(atingidas: AutorizacaoResponseDTO[], hoje: string): { titulo: string; texto: string } | null {
  const [primeira, ...outras] = atingidas;
  if (!primeira) return null;
  if (outras.length > 0) {
    return { titulo: `Tem ${atingidas.length} autorizações`, texto: 'Com o bloqueio, elas deixam de valer.' };
  }
  const { validade, quemPediu, unidade } = primeira;
  const quando =
    validade.tipo === 'PERIODO'
      ? `até ${formatarDiaMes(validade.fim)}`
      : validade.tipo === 'DIAS_DA_SEMANA'
        ? `para ${escreverDias(validade.dias)}`
        : validade.dia === hoje
          ? 'para hoje'
          : `para ${formatarDiaMes(validade.dia)}`;
  return {
    titulo: `Tem autorização ${quando}`,
    texto: `${quemPediu}, da ${semQuebra(formatarUnidade(unidade))}, pediu a entrada. Com o bloqueio, ela deixa de valer.`,
  };
}
