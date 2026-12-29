import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { acharBloqueioDaPlaca, autorizacoesAtingidas, jaTerminou } from '@/regras/regrasDeAcesso';
import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import type {
  AutorizarRequestDTO,
  BloquearRequestDTO,
  DesbloquearRequestDTO,
  RegrasDeAcessoResponseDTO,
} from '@/types/dto/regrasDeAcesso';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;
const HOJE = AGORA_FICTICIO.slice(0, 10);

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

const proximoId = (usados: { id: number }[]) => Math.max(0, ...usados.map(({ id }) => id)) + 1;

export function listarAutorizacoes(): AutorizacaoResponseDTO[] {
  const entradasDeHoje = listarMovimento().filter(
    ({ dataHora, situacao }) => dataHora.startsWith(HOJE) && situacao === 'REGISTRADA',
  );
  return REGISTROS_DA_SESSAO.autorizacoes
    .filter(({ validade }) => !jaTerminou(validade, HOJE))
    .map((autorizacao) => ({
      ...autorizacao,
      entrouEm: entradasDeHoje.find((entrada) => entrada.autorizacao?.id === autorizacao.id)?.dataHora ?? null,
    }));
}

export function listarBloqueios(): BloqueioResponseDTO[] {
  return [...REGISTROS_DA_SESSAO.bloqueios];
}

export async function buscarRegrasDeAcesso(): Promise<RegrasDeAcessoResponseDTO> {
  await esperar();
  const negadas = listarMovimento().filter(({ situacao }) => situacao === 'NEGADA');
  return {
    autorizacoes: listarAutorizacoes(),
    bloqueios: listarBloqueios().map((bloqueio) => ({
      ...bloqueio,
      ultimaTentativa:
        negadas.find(
          ({ nome, placa, dataHora }) =>
            dataHora.slice(0, 10) >= bloqueio.data && (mesmaPlaca(placa, bloqueio.placa) || mesmoNome(nome, bloqueio.nome)),
        )?.dataHora ?? null,
    })),
    unidades: [...REGISTROS_DA_SESSAO.unidades],
  };
}

function recusarPlacaBloqueada(placa: string | null): void {
  if (acharBloqueioDaPlaca(listarBloqueios(), placa)) throw new Error('A placa está bloqueada.');
}

function exigirSindico({ perfil }: UsuarioResponseDTO): void {
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode bloquear e desbloquear.');
}

export async function autorizar(dados: AutorizarRequestDTO, usuario: UsuarioResponseDTO): Promise<AutorizacaoResponseDTO> {
  await esperar();
  recusarPlacaBloqueada(dados.placa);
  const { autorizacoes, cancelamentos } = REGISTROS_DA_SESSAO;
  const autorizacao: AutorizacaoResponseDTO = {
    ...dados,
    id: proximoId([...autorizacoes, ...cancelamentos.map((cancelamento) => cancelamento.autorizacao)]),
    registradaPor: usuario.nome,
    registradaEm: AGORA_FICTICIO,
    alteracao: null,
    entrouEm: null,
  };
  autorizacoes.unshift(autorizacao);
  return autorizacao;
}

export async function editarAutorizacao(
  idAutorizacao: number,
  dados: AutorizarRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<AutorizacaoResponseDTO> {
  await esperar();
  recusarPlacaBloqueada(dados.placa);
  const { autorizacoes, edicoes } = REGISTROS_DA_SESSAO;
  const posicao = autorizacoes.findIndex(({ id }) => id === idAutorizacao);
  const atual = autorizacoes[posicao];
  if (!atual) throw new Error('A autorização não existe mais.');

  const alteracao = { por: usuario.nome, em: AGORA_FICTICIO };
  const editada = { ...atual, ...dados, alteracao };
  edicoes.push({ antes: atual, ...alteracao });
  autorizacoes[posicao] = editada;
  return editada;
}

function retirarAutorizacoes(ids: number[], por: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  const retiradas = sessao.autorizacoes.filter(({ id }) => ids.includes(id));
  sessao.cancelamentos.push(...retiradas.map((autorizacao) => ({ autorizacao, por, em: AGORA_FICTICIO })));
  sessao.autorizacoes = sessao.autorizacoes.filter(({ id }) => !ids.includes(id));
}

export async function cancelarAutorizacao(idAutorizacao: number, usuario: UsuarioResponseDTO): Promise<void> {
  await esperar();
  if (!REGISTROS_DA_SESSAO.autorizacoes.some(({ id }) => id === idAutorizacao)) {
    throw new Error('A autorização não existe mais.');
  }
  retirarAutorizacoes([idAutorizacao], usuario.nome);
}

export async function bloquear(dados: BloquearRequestDTO, usuario: UsuarioResponseDTO): Promise<BloqueioResponseDTO> {
  await esperar();
  exigirSindico(usuario);
  const { bloqueios, desbloqueios } = REGISTROS_DA_SESSAO;
  const bloqueio: BloqueioResponseDTO = {
    ...dados,
    id: proximoId([...bloqueios, ...desbloqueios.map((desbloqueio) => desbloqueio.bloqueio)]),
    bloqueadoPor: `${usuario.nome}, ${usuario.cargo.toLowerCase()}`,
    data: HOJE,
    bloqueadoEm: AGORA_FICTICIO,
  };
  bloqueios.unshift(bloqueio);
  retirarAutorizacoes(
    autorizacoesAtingidas(listarAutorizacoes(), dados.nome, dados.placa).map(({ id }) => id),
    usuario.nome,
  );
  return bloqueio;
}

export async function desbloquear(
  { idBloqueio, motivo }: DesbloquearRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<void> {
  await esperar();
  exigirSindico(usuario);
  const sessao = REGISTROS_DA_SESSAO;
  const bloqueio = sessao.bloqueios.find(({ id }) => id === idBloqueio);
  if (!bloqueio) throw new Error('O bloqueio não existe mais.');
  sessao.desbloqueios.push({ bloqueio, motivo, por: usuario.nome, em: AGORA_FICTICIO });
  sessao.bloqueios = sessao.bloqueios.filter(({ id }) => id !== idBloqueio);
}
