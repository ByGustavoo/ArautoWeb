import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import type { RecadoFicticio } from '@/mocks/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { HORAS_DO_TURNO } from '@/mocks/turno';
import { estaParada } from '@/regras/encomendas';
import { apareceNosResolvidos, ordenarRecados } from '@/regras/passagemDeTurno';
import { valeEm } from '@/regras/statusDaConsulta';
import type {
  EscreverRecadoRequestDTO,
  PassagemDeTurnoResponseDTO,
  RecadoResolvidoResponseDTO,
  TurnoPassadoResponseDTO,
} from '@/types/dto/passagemDeTurno';
import type { RecadoResponseDTO } from '@/types/dto/portaria';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { somarHoras } from '@/utils/datas';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';
import { listarAutorizacoes } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function paraResposta(
  { id, categoria, texto, autor, dataHora, lidoPor }: RecadoFicticio,
  idUsuario: number,
): RecadoResponseDTO {
  return { id, categoria, texto, autor, dataHora, lido: lidoPor.includes(idUsuario) };
}

export function listarRecadosEmAberto(idUsuario: number): RecadoResponseDTO[] {
  const abertos = REGISTROS_DA_SESSAO.recados.filter(({ resolucao }) => !resolucao);
  return ordenarRecados(abertos).map((recado) => paraResposta(recado, idUsuario));
}

function listarResolvidos(idUsuario: number): RecadoResolvidoResponseDTO[] {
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

export async function buscarPassagemDeTurno({ id }: UsuarioResponseDTO): Promise<PassagemDeTurnoResponseDTO> {
  await esperar();
  const { turno } = REGISTROS_DA_SESSAO;
  const doTurno = (dataHora: string) => dataHora >= turno.inicio;
  const entradas = listarMovimento().filter(({ dataHora }) => doTurno(dataHora));
  const pendentes = listarEncomendasPendentes();
  const retiradas = listarRetiradas();
  return {
    turno,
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

export async function escreverRecado(
  dados: EscreverRecadoRequestDTO,
  { id, nome }: UsuarioResponseDTO,
): Promise<RecadoResponseDTO> {
  await esperar();
  const { recados } = REGISTROS_DA_SESSAO;
  const recado: RecadoFicticio = {
    ...dados,
    id: Math.max(0, ...recados.map((anterior) => anterior.id)) + 1,
    autor: nome,
    dataHora: AGORA_FICTICIO,
    lidoPor: [id],
    resolucao: null,
  };
  recados.push(recado);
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

export async function passarTurno({ id, nome }: UsuarioResponseDTO): Promise<TurnoPassadoResponseDTO> {
  await esperar();
  if (REGISTROS_DA_SESSAO.turno.idPorteiro !== id) throw new Error('Só quem está no turno pode passar.');
  return avancarTurno(nome);
}

function avancarTurno(nome: string): TurnoPassadoResponseDTO {
  const { turno, turnosPassados, usuarios } = REGISTROS_DA_SESSAO;
  const proximo = usuarios.find((usuario) => usuario.nome === turno.proximoPorteiro && usuario.ativo);
  turnosPassados.push({ turno, por: nome, em: AGORA_FICTICIO });
  if (!proximo) return { em: AGORA_FICTICIO, proximoPorteiro: null };

  REGISTROS_DA_SESSAO.turno = {
    idPorteiro: proximo.id,
    porteiro: proximo.nome,
    inicio: AGORA_FICTICIO,
    fim: somarHoras(turno.fim, HORAS_DO_TURNO),
    proximoPorteiro: turno.porteiro,
  };
  return { em: AGORA_FICTICIO, proximoPorteiro: { nome: proximo.nome, usuario: proximo.usuario } };
}

export function tirarDoTurno({ id, nome }: Pick<UsuarioResponseDTO, 'id' | 'nome'>, por: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  if (sessao.turno.idPorteiro === id && sessao.turno.proximoPorteiro) avancarTurno(por);
  if (sessao.turno.proximoPorteiro === nome) sessao.turno = { ...sessao.turno, proximoPorteiro: null };
}

export function trocarNomeNoTurno(antigo: string, novo: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  const { porteiro, proximoPorteiro } = sessao.turno;
  sessao.turno = {
    ...sessao.turno,
    porteiro: porteiro === antigo ? novo : porteiro,
    proximoPorteiro: proximoPorteiro === antigo ? novo : proximoPorteiro,
  };
}

export function assumirTurnoVago({ id, nome, perfil }: UsuarioResponseDTO): void {
  const sessao = REGISTROS_DA_SESSAO;
  const noTurno = sessao.usuarios.find((usuario) => usuario.id === sessao.turno.idPorteiro);
  if (perfil !== 'PORTEIRO' || (noTurno?.ativo && noTurno.perfil === 'PORTEIRO')) return;
  sessao.turno = { ...sessao.turno, idPorteiro: id, porteiro: nome };
}
