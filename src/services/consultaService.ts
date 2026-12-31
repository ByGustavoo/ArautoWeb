import { ENTRADAS_DE_HOJE } from '@/mocks/entradas';
import { PESSOAS_FREQUENTES } from '@/mocks/movimento';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { acharUnidade } from '@/mocks/unidades';
import { PESSOAS_CONHECIDAS } from '@/mocks/visitas';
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
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { listarEncomendasPendentes } from './encomendasService';
import { guardarNoMovimento, listarMovimento } from './entradasService';
import { avisarTentativaDeBloqueado } from './passagemDeTurnoService';
import { listarAutorizacoes, listarBloqueios } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;
const SEM_NOME = 'Pessoa não identificada';

const PRIORIDADE: Partial<Record<StatusConsulta, number>> = { BLOQUEADO: 0, AUTORIZADO: 1 };

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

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
  return listarBloqueios().find((bloqueio) => mesmaPlaca(bloqueio.placa, placa) || mesmoNome(bloqueio.nome, nome)) ?? null;
}

function descreverVisita(entrada: RegistroDeEntradaResponseDTO): VisitaResponseDTO {
  const { id, nome, tipo, empresa, dataHora, unidade, liberadoPor, porteiro, situacao } = entrada;
  const negada = situacao === 'NEGADA';
  return { id: String(id), nome, tipo, empresa, dataHora, unidade, morador: liberadoPor, porteiro, negada };
}

function listarVisitas(): VisitaResponseDTO[] {
  return listarMovimento()
    .filter(({ situacao }) => situacao !== 'ANULADA')
    .map(descreverVisita);
}

function chaveDaPessoa({ nome, placa }: Pick<PessoaFicticia, 'nome' | 'placa'>): string {
  return normalizarTexto(nome === SEM_NOME ? `${nome} ${placa}` : nome);
}

function listarVisitantes(): PessoaFicticia[] {
  const semDocumento = { tipo: 'VISITANTE' as const, empresa: null, documento: null };
  const todos: PessoaFicticia[] = [
    ...REGISTROS_DA_SESSAO.pessoas,
    ...PESSOAS_CONHECIDAS,
    ...[...ENTRADAS_DE_HOJE, ...PESSOAS_FREQUENTES].map((pessoa) => ({ ...pessoa, documento: null })),
    ...listarAutorizacoes().map(({ nome, placa, unidade }) => ({ ...semDocumento, nome, placa, unidade })),
    ...listarBloqueios().map(({ nome, placa }) => ({
      ...semDocumento,
      nome: nome ?? SEM_NOME,
      placa,
      unidade: null,
    })),
  ];
  const porNome = new Map<string, PessoaFicticia>();
  todos.forEach((pessoa) => {
    const chave = chaveDaPessoa(pessoa);
    const conhecida = porNome.get(chave);
    if (!conhecida) porNome.set(chave, pessoa);
    else if (!conhecida.placa && pessoa.placa) porNome.set(chave, { ...conhecida, placa: pessoa.placa });
  });
  return [...porNome.values()];
}

function descreverVisitante(pessoa: PessoaFicticia, visitas: VisitaResponseDTO[]): PessoaConsultadaResponseDTO {
  const bloqueio = acharBloqueio(pessoa.nome, pessoa.placa);
  const autorizacao =
    listarAutorizacoes().find(({ nome, validade }) => mesmoNome(nome, pessoa.nome) && valeEm(validade, AGORA_FICTICIO)) ??
    null;
  const daPessoa = visitas.filter(({ nome }) => mesmoNome(nome, pessoa.nome));

  return {
    id: `visitante-${chaveDaPessoa(pessoa).replace(/\s+/g, '-')}`,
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
    destino: acharUnidade(autorizacao?.unidade ?? pessoa.unidade, REGISTROS_DA_SESSAO.unidades),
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
    ...REGISTROS_DA_SESSAO.unidades.flatMap((moradia) =>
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
  const autorizacao = listarAutorizacoes().find(({ id }) => id === idAutorizacao);
  return autorizacao ? reconhecerPessoa(autorizacao.nome) : null;
}

export async function listarEsperadosDeHoje(): Promise<AutorizacaoResponseDTO[]> {
  await esperar();
  return listarAutorizacoes().filter(({ validade, entrouEm }) => valeEm(validade, AGORA_FICTICIO) && !entrouEm);
}

export async function listarUnidades(): Promise<UnidadeResponseDTO[]> {
  await esperar();
  return [...REGISTROS_DA_SESSAO.unidades];
}

type ResultadoDoRegistro = Pick<RegistroDeEntradaResponseDTO, 'situacao' | 'liberadoPor' | 'autorizacao' | 'motivo'>;

function guardarVisita(
  { nome, tipo, empresa, placa, documento, unidade }: PessoaNaPortariaRequestDTO,
  autor: string,
  resultado: ResultadoDoRegistro,
): VisitaResponseDTO {
  const entrada = guardarNoMovimento({ nome, tipo, empresa, placa, unidade, porteiro: autor, ...resultado });
  if (!listarVisitantes().some((conhecida) => mesmoNome(conhecida.nome, nome))) {
    REGISTROS_DA_SESSAO.pessoas.push({ nome, tipo, empresa, documento, placa, unidade });
  }
  return descreverVisita(entrada);
}

export async function registrarEntrada(
  { idAutorizacao, liberadoPor, ...pessoa }: RegistrarEntradaRequestDTO,
  autor: string,
): Promise<VisitaResponseDTO> {
  await esperar();
  const bloqueio = listarBloqueios().find(({ placa }) => mesmaPlaca(placa, pessoa.placa));
  if (bloqueio) throw new ErroBloqueio(bloqueio);

  const autorizacao = listarAutorizacoes().find(({ id }) => id === idAutorizacao);
  return guardarVisita(pessoa, autor, {
    situacao: 'REGISTRADA',
    liberadoPor,
    autorizacao: autorizacao ? { id: autorizacao.id, validade: autorizacao.validade } : null,
    motivo: null,
  });
}

export async function registrarEntradaNegada(
  { motivo, ...pessoa }: RegistrarEntradaNegadaRequestDTO,
  autor: string,
): Promise<VisitaResponseDTO> {
  await esperar();
  const bloqueio = acharBloqueio(pessoa.nome, pessoa.placa);
  if (bloqueio) avisarTentativaDeBloqueado(bloqueio, pessoa.nome);
  return guardarVisita(pessoa, autor, { situacao: 'NEGADA', liberadoPor: null, autorizacao: null, motivo });
}
