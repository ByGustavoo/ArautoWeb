import { REGISTROS_DA_SESSAO, guardarCadastro } from '@/mocks/registros';
import type { RecadoFicticio } from '@/mocks/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { escreverAvisoDeBloqueio } from '@/regras/avisoDeBloqueio';
import { estaParada } from '@/regras/encomendas';
import { apareceNosResolvidos, ordenarRecados } from '@/regras/passagemDeTurno';
import { valeEm } from '@/regras/statusDaConsulta';
import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import type {
  EscreverRecadoRequestDTO,
  PassagemDeTurnoResponseDTO,
  RecadoResolvidoResponseDTO,
} from '@/types/dto/passagemDeTurno';
import type { RecadoResponseDTO } from '@/types/dto/portaria';
import type { QuemPodeEntrarResponseDTO } from '@/types/dto/sessao';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';
import { listarAutorizacoes } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function paraResposta(
  { id, categoria, texto, autor, dataHora, lidoPor }: RecadoFicticio,
  idUsuario: string,
): RecadoResponseDTO {
  return { id, categoria, texto, autor, dataHora, lido: lidoPor.includes(idUsuario) };
}

export function listarRecadosEmAberto(idUsuario: string): RecadoResponseDTO[] {
  const abertos = REGISTROS_DA_SESSAO.recados.filter(({ resolucao }) => !resolucao);
  return ordenarRecados(abertos).map((recado) => paraResposta(recado, idUsuario));
}

function listarResolvidos(idUsuario: string): RecadoResolvidoResponseDTO[] {
  return REGISTROS_DA_SESSAO.recados
    .flatMap((recado) =>
      recado.resolucao && apareceNosResolvidos(recado.resolucao.em, AGORA_FICTICIO)
        ? [{ ...paraResposta(recado, idUsuario), resolucao: recado.resolucao }]
        : [],
    )
    .sort((a, b) => b.resolucao.em.localeCompare(a.resolucao.em) || b.id - a.id);
}

function alterarRecado(idRecado: number, alterar: (recado: RecadoFicticio) => RecadoFicticio) {
  const { recados } = REGISTROS_DA_SESSAO;
  const posicao = recados.findIndex(({ id }) => id === idRecado);
  const recado = recados[posicao];
  if (!recado) throw new Error('O recado não existe mais.');
  recados[posicao] = alterar(recado);
}

function listarQuemPodeAssumir(idDeQuemPassa: string): QuemPodeEntrarResponseDTO[] {
  return REGISTROS_DA_SESSAO.usuarios
    .filter(({ id, ativo, perfil }) => ativo && perfil === 'PORTEIRO' && id !== idDeQuemPassa)
    .map(({ id, nome, perfil }) => ({ id, nome, perfil }));
}

export async function buscarPassagemDeTurno({ id }: UsuarioResponseDTO): Promise<PassagemDeTurnoResponseDTO> {
  await esperar();
  const { turno } = REGISTROS_DA_SESSAO;
  const doTurno = (dataHora: string) => dataHora >= (turno?.inicio ?? AGORA_FICTICIO.slice(0, 10));
  const entradas = listarMovimento().filter(({ dataHora }) => doTurno(dataHora));
  const pendentes = listarEncomendasPendentes();
  const retiradas = listarRetiradas();
  return {
    turno,
    quemPodeAssumir: listarQuemPodeAssumir(id),
    numeros: {
      entradas: entradas.filter(({ situacao }) => situacao === 'REGISTRADA').length,
      entradasNegadas: entradas.filter(({ situacao }) => situacao === 'NEGADA').length,
      encomendasQueChegaram: [...pendentes, ...retiradas].filter(({ chegada }) => doTurno(chegada)).length,
      encomendasRetiradas: retiradas.filter(({ retiradaEm }) => doTurno(retiradaEm)).length,
    },
    emAberto: listarRecadosEmAberto(id),
    resolvidos: listarResolvidos(id),
    autorizadosPorChegar: listarAutorizacoes().filter(
      ({ validade, entrouEm }) => valeEm(validade, AGORA_FICTICIO) && !entrouEm,
    ).length,
    encomendasPendentes: pendentes.length,
    encomendasParadas: pendentes.filter(({ chegada }) => estaParada(chegada, AGORA_FICTICIO)).length,
  };
}

function proximoIdDeRecado(): number {
  return Math.max(0, ...REGISTROS_DA_SESSAO.recados.map(({ id }) => id)) + 1;
}

export function avisarTentativaDeBloqueado(bloqueio: BloqueioResponseDTO, nome: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  const emAberto = sessao.recados.find(({ aviso, resolucao }) => aviso?.idBloqueio === bloqueio.id && !resolucao);
  const tentativas = (emAberto?.aviso?.tentativas ?? 0) + 1;
  const recado: RecadoFicticio = {
    id: emAberto?.id ?? proximoIdDeRecado(),
    categoria: 'SEGURANCA',
    texto: escreverAvisoDeBloqueio({ bloqueio, nome, tentativas, em: AGORA_FICTICIO }),
    autor: null,
    dataHora: AGORA_FICTICIO,
    lidoPor: [],
    resolucao: null,
    aviso: { idBloqueio: bloqueio.id, tentativas },
  };
  sessao.recados = [...sessao.recados.filter((outro) => outro !== emAberto), recado];
}

export async function escreverRecado(
  dados: EscreverRecadoRequestDTO,
  { id, nome }: UsuarioResponseDTO,
): Promise<RecadoResponseDTO> {
  await esperar();
  const recado: RecadoFicticio = {
    ...dados,
    id: proximoIdDeRecado(),
    autor: nome,
    dataHora: AGORA_FICTICIO,
    lidoPor: [id],
    resolucao: null,
  };
  REGISTROS_DA_SESSAO.recados.push(recado);
  return paraResposta(recado, id);
}

export async function marcarRecadosComoLidos(idsDosRecados: number[], { id }: UsuarioResponseDTO): Promise<void> {
  await esperar();
  for (const idRecado of idsDosRecados) {
    alterarRecado(idRecado, (recado) => ({ ...recado, lidoPor: [...new Set([...recado.lidoPor, id])] }));
  }
}

export async function resolverRecado(idRecado: number, { nome }: UsuarioResponseDTO): Promise<void> {
  await esperar();
  alterarRecado(idRecado, (recado) => ({
    ...recado,
    resolucao: recado.resolucao ?? { por: nome, em: AGORA_FICTICIO },
  }));
}

export async function reabrirRecado(idRecado: number, { nome }: UsuarioResponseDTO): Promise<void> {
  await esperar();
  alterarRecado(idRecado, (recado) => {
    if (recado.resolucao) {
      REGISTROS_DA_SESSAO.reaberturas.push({
        idRecado,
        resolucao: recado.resolucao,
        por: nome,
        em: AGORA_FICTICIO,
      });
    }
    return { ...recado, resolucao: null };
  });
}

export async function passarTurno({ id, nome }: UsuarioResponseDTO, idDeQuemAssume: string): Promise<void> {
  await esperar();
  if (REGISTROS_DA_SESSAO.turno?.idPorteiro !== id) throw new Error('Só quem está na portaria pode passar o turno.');
  const proximo = listarQuemPodeAssumir(id).find((porteiro) => porteiro.id === idDeQuemAssume);
  if (!proximo) throw new Error('Escolha um porteiro que possa entrar.');
  trocarDeTurno(proximo, nome);
}

export function assumirPortaria(quem: Pick<UsuarioResponseDTO, 'id' | 'nome'>): void {
  if (REGISTROS_DA_SESSAO.turno?.idPorteiro !== quem.id) trocarDeTurno(quem, quem.nome);
}

export function tirarDaPortaria({ id }: Pick<UsuarioResponseDTO, 'id'>): void {
  if (REGISTROS_DA_SESSAO.turno?.idPorteiro === id) REGISTROS_DA_SESSAO.turno = null;
}

export function trocarNomeNoTurno({ id, nome }: Pick<UsuarioResponseDTO, 'id' | 'nome'>): void {
  const { turno } = REGISTROS_DA_SESSAO;
  if (turno?.idPorteiro === id) REGISTROS_DA_SESSAO.turno = { ...turno, porteiro: nome };
}

function trocarDeTurno({ id, nome }: Pick<UsuarioResponseDTO, 'id' | 'nome'>, por: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  sessao.trocasDeTurno.push({ de: sessao.turno?.porteiro ?? null, para: nome, por, em: AGORA_FICTICIO });
  sessao.turno = { idPorteiro: id, porteiro: nome, inicio: AGORA_FICTICIO };
  guardarCadastro();
}
