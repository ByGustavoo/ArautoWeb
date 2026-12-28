import { AUTORIZACOES_DE_HOJE } from '@/mocks/autorizacoes';
import { BLOQUEIOS } from '@/mocks/bloqueios';
import { ENTRADAS_DE_HOJE } from '@/mocks/entradas';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { TURNO_ATUAL } from '@/mocks/turno';
import { UNIDADES, acharUnidade } from '@/mocks/unidades';
import { PESSOAS_CONHECIDAS, VISITAS_ANTERIORES } from '@/mocks/visitas';
import type { PessoaFicticia } from '@/mocks/visitas';
import { nomeCombina, nomeParecido, placaCombina, primeiroNomeParecido } from '@/regras/buscaDePessoas';
import { definirStatus, valeEm } from '@/regras/statusDaConsulta';
import type {
  BloqueioResponseDTO,
  ConsultaResponseDTO,
  PessoaConsultadaResponseDTO,
  PessoaNaPortariaRequestDTO,
  RegistrarEntradaNegadaRequestDTO,
  RegistrarEntradaRequestDTO,
  StatusConsulta,
  UnidadeResponseDTO,
  VisitaResponseDTO,
} from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { normalizarPlaca } from '@/utils/placas';
import { listarEncomendasPendentes } from './encomendasService';

const DEMORA_FICTICIA_MS = 150;
const SEM_NOME = 'Pessoa não identificada';

const PRIORIDADE: Partial<Record<StatusConsulta, number>> = { BLOQUEADO: 0, AUTORIZADO: 1 };

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

const mesmoNome = (a: string | null, b: string | null) =>
  a !== null && b !== null && normalizarTexto(a) === normalizarTexto(b);
const mesmaPlaca = (a: string | null, b: string | null) =>
  a !== null && b !== null && normalizarPlaca(a) === normalizarPlaca(b);
const mesmaUnidade = (a: Unidade | null, b: Unidade | null) =>
  a !== null && b !== null && chaveDaUnidade(a) === chaveDaUnidade(b);

export class ErroBloqueio extends Error {
  readonly bloqueio: BloqueioResponseDTO;

  constructor(bloqueio: BloqueioResponseDTO) {
    super('A entrada está bloqueada.');
    this.name = 'ErroBloqueio';
    this.bloqueio = bloqueio;
  }
}

function acharBloqueio(nome: string, placa: string | null): BloqueioResponseDTO | null {
  return BLOQUEIOS.find((bloqueio) => mesmaPlaca(bloqueio.placa, placa) || mesmoNome(bloqueio.nome, nome)) ?? null;
}

function listarVisitas(): VisitaResponseDTO[] {
  const deHoje = ENTRADAS_DE_HOJE.map((entrada) => ({
    id: `hoje-${entrada.id}`,
    nome: entrada.nome,
    tipo: entrada.tipo,
    empresa: entrada.empresa,
    dataHora: entrada.dataHora,
    unidade: entrada.unidade,
    morador: acharUnidade(entrada.unidade)?.moradores[0]?.nome ?? null,
    porteiro: TURNO_ATUAL.porteiro,
    negada: false,
  }));
  return [...REGISTROS_DA_SESSAO.visitas, ...deHoje, ...VISITAS_ANTERIORES].sort((a, b) =>
    b.dataHora.localeCompare(a.dataHora),
  );
}

function listarVisitantes(): PessoaFicticia[] {
  const semDocumento = { tipo: 'VISITANTE' as const, empresa: null, documento: null };
  const todos: PessoaFicticia[] = [
    ...REGISTROS_DA_SESSAO.pessoas,
    ...PESSOAS_CONHECIDAS,
    ...ENTRADAS_DE_HOJE.map((entrada) => ({ ...entrada, documento: null })),
    ...AUTORIZACOES_DE_HOJE.map(({ nome, placa, unidade }) => ({ ...semDocumento, nome, placa, unidade })),
    ...BLOQUEIOS.filter(({ nome }) => nome === null).map(({ placa }) => ({
      ...semDocumento,
      nome: SEM_NOME,
      placa,
      unidade: null,
    })),
  ];
  return todos.filter((pessoa, indice) => todos.findIndex(({ nome }) => mesmoNome(nome, pessoa.nome)) === indice);
}

function descreverVisitante(pessoa: PessoaFicticia, visitas: VisitaResponseDTO[]): PessoaConsultadaResponseDTO {
  const bloqueio = acharBloqueio(pessoa.nome, pessoa.placa);
  const autorizacao =
    AUTORIZACOES_DE_HOJE.find(({ nome, validade }) => mesmoNome(nome, pessoa.nome) && valeEm(validade, AGORA_FICTICIO)) ??
    null;
  const daPessoa = visitas.filter(({ nome }) => mesmoNome(nome, pessoa.nome));

  return {
    id: `visitante-${normalizarTexto(pessoa.nome).replace(/\s+/g, '-')}`,
    nome: pessoa.nome,
    tipo: pessoa.tipo,
    empresa: pessoa.empresa,
    documento: pessoa.documento,
    placa: pessoa.placa,
    status: definirStatus({
      bloqueada: bloqueio !== null,
      moradora: false,
      autorizada: autorizacao !== null,
      visitas: daPessoa.length,
    }),
    destino: acharUnidade(autorizacao?.unidade ?? pessoa.unidade),
    visitas: daPessoa,
    autorizacao,
    bloqueio,
    encomendas: [],
  };
}

function descreverMorador(nome: string, moradia: UnidadeResponseDTO, visitas: VisitaResponseDTO[]): PessoaConsultadaResponseDTO {
  const ehTitular = moradia.moradores[0]?.nome === nome;
  const placa = ehTitular ? (moradia.veiculos[0]?.placa ?? null) : null;
  const bloqueio = acharBloqueio(nome, placa);

  return {
    id: `morador-${chaveDaUnidade(moradia.unidade)}-${normalizarTexto(nome).replace(/\s+/g, '-')}`,
    nome,
    tipo: 'MORADOR',
    empresa: null,
    documento: null,
    placa,
    status: definirStatus({ bloqueada: bloqueio !== null, moradora: true, autorizada: false, visitas: 0 }),
    destino: moradia,
    visitas: visitas.filter(({ unidade }) => mesmaUnidade(unidade, moradia.unidade)),
    autorizacao: null,
    bloqueio,
    encomendas: listarEncomendasPendentes().filter(({ unidade }) => mesmaUnidade(unidade, moradia.unidade)),
  };
}

export async function consultar(busca: string): Promise<ConsultaResponseDTO> {
  await esperar();
  const visitas = listarVisitas();
  const todas = [
    ...listarVisitantes().map((pessoa) => ({
      nome: pessoa.nome,
      placas: [pessoa.placa],
      descrever: () => descreverVisitante(pessoa, visitas),
    })),
    ...UNIDADES.flatMap((moradia) =>
      moradia.moradores.map(({ nome, titular }) => ({
        nome,
        placas: titular ? moradia.veiculos.map(({ placa }) => placa) : [],
        descrever: () => {
          const placaBuscada = moradia.veiculos.find(({ placa }) => titular && placaCombina(placa, busca))?.placa;
          const morador = descreverMorador(nome, moradia, visitas);
          return { ...morador, placa: placaBuscada ?? morador.placa };
        },
      })),
    ),
  ];

  const exatas = todas.filter(
    ({ nome, placas }) =>
      (nome !== SEM_NOME && nomeCombina(nome, busca)) || placas.some((placa) => placaCombina(placa, busca)),
  );
  const parecidas = todas.filter(
    (pessoa) =>
      !exatas.includes(pessoa) &&
      pessoa.nome !== SEM_NOME &&
      (nomeParecido(pessoa.nome, busca) || (exatas.length === 0 && primeiroNomeParecido(pessoa.nome, busca))),
  );
  const ordenar = (grupo: typeof todas) =>
    grupo
      .map(({ descrever }) => descrever())
      .sort(
        (a, b) =>
          (PRIORIDADE[a.status] ?? 2) - (PRIORIDADE[b.status] ?? 2) || a.nome.localeCompare(b.nome, 'pt-BR'),
      );

  return { encontrou: exatas.length > 0, pessoas: [...ordenar(exatas), ...ordenar(parecidas)] };
}

export async function reconhecerPessoa(nome: string): Promise<PessoaConsultadaResponseDTO | null> {
  await esperar();
  const pessoa = listarVisitantes().find((candidata) => candidata.nome !== SEM_NOME && mesmoNome(candidata.nome, nome));
  return pessoa ? descreverVisitante(pessoa, listarVisitas()) : null;
}

export async function buscarPessoaAutorizada(idAutorizacao: number): Promise<PessoaConsultadaResponseDTO | null> {
  const autorizacao = AUTORIZACOES_DE_HOJE.find(({ id }) => id === idAutorizacao);
  return autorizacao ? reconhecerPessoa(autorizacao.nome) : null;
}

export async function listarUnidades(): Promise<UnidadeResponseDTO[]> {
  await esperar();
  return [...UNIDADES];
}

function guardarVisita(
  pessoa: PessoaNaPortariaRequestDTO,
  autor: string,
  resultado: { morador: string | null; negada: boolean },
): VisitaResponseDTO {
  const visita: VisitaResponseDTO = {
    id: `sessao-${REGISTROS_DA_SESSAO.visitas.length + 1}`,
    nome: pessoa.nome,
    tipo: pessoa.tipo,
    empresa: pessoa.empresa,
    dataHora: AGORA_FICTICIO,
    unidade: pessoa.unidade,
    porteiro: autor,
    ...resultado,
  };
  REGISTROS_DA_SESSAO.visitas.unshift(visita);
  if (!listarVisitantes().some(({ nome }) => mesmoNome(nome, pessoa.nome))) {
    const { nome, tipo, empresa, documento, placa, unidade } = pessoa;
    REGISTROS_DA_SESSAO.pessoas.push({ nome, tipo, empresa, documento, placa, unidade });
  }
  return visita;
}

export async function registrarEntrada(
  { idAutorizacao, liberadoPor, ...pessoa }: RegistrarEntradaRequestDTO,
  autor: string,
): Promise<VisitaResponseDTO> {
  await esperar();
  const bloqueio = BLOQUEIOS.find(({ placa }) => mesmaPlaca(placa, pessoa.placa));
  if (bloqueio) throw new ErroBloqueio(bloqueio);

  const { nome, tipo, empresa, placa, unidade } = pessoa;
  REGISTROS_DA_SESSAO.entradas.unshift({
    id: ENTRADAS_DE_HOJE.length + REGISTROS_DA_SESSAO.entradas.length + 1,
    nome,
    tipo,
    empresa,
    placa,
    unidade,
    dataHora: AGORA_FICTICIO,
  });
  if (idAutorizacao !== null) REGISTROS_DA_SESSAO.autorizacoesUsadas.set(idAutorizacao, AGORA_FICTICIO);
  return guardarVisita(pessoa, autor, { morador: liberadoPor, negada: false });
}

export async function registrarEntradaNegada(
  { motivo: _motivo, ...pessoa }: RegistrarEntradaNegadaRequestDTO,
  autor: string,
): Promise<VisitaResponseDTO> {
  await esperar();
  return guardarVisita(pessoa, autor, { morador: null, negada: true });
}
