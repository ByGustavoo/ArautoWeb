import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { ordenarUnidades } from '@/regras/unidades';
import { descreverGravacao, guardarMorador as comMorador, precisaDeNovoTitular, removerMorador as semMorador } from '@/regras/moradia';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type {
  CadastrarUnidadeRequestDTO,
  EditarUnidadeRequestDTO,
  GuardarMoradorRequestDTO,
  GuardarVeiculoRequestDTO,
  PaginaDaUnidadeResponseDTO,
  RemoverMoradorRequestDTO,
  UnidadeDaListaResponseDTO,
} from '@/types/dto/unidades';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { formatarPlaca } from '@/utils/placas';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';
import { listarBloqueios } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export async function buscarUnidades(): Promise<UnidadeDaListaResponseDTO[]> {
  await esperar();
  const pendentes = listarEncomendasPendentes().map(({ unidade }) => chaveDaUnidade(unidade));
  return REGISTROS_DA_SESSAO.unidades.map((unidade) => ({
    ...unidade,
    encomendasPendentes: pendentes.filter((chave) => chave === chaveDaUnidade(unidade.unidade)).length,
  }));
}

function exigirSindico({ perfil }: UsuarioResponseDTO): void {
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode cadastrar e editar unidades.');
}

interface Anotacao {
  acao: string;
  alvo?: string;
}

function anotar(unidade: Unidade, { acao, alvo }: Anotacao, { nome }: UsuarioResponseDTO): void {
  REGISTROS_DA_SESSAO.acoesEmUnidades.push({ unidade, acao, alvo: alvo ?? null, por: nome, em: AGORA_FICTICIO });
}

function achar(chave: string): UnidadeResponseDTO | null {
  return REGISTROS_DA_SESSAO.unidades.find(({ unidade }) => chaveDaUnidade(unidade) === chave) ?? null;
}

function exigirUnidade(chave: string): UnidadeResponseDTO {
  const unidade = achar(chave);
  if (!unidade) throw new Error('A unidade não existe mais.');
  return unidade;
}

function listarDaUnidade(chave: string) {
  const daUnidade = ({ unidade }: { unidade: Unidade | null }) => unidade !== null && chaveDaUnidade(unidade) === chave;
  const { autorizacoes, cancelamentos } = REGISTROS_DA_SESSAO;
  return {
    entradas: listarMovimento().filter(daUnidade),
    encomendasPendentes: listarEncomendasPendentes().filter(daUnidade),
    encomendasRetiradas: listarRetiradas().filter(daUnidade),
    autorizacoes: [...autorizacoes, ...cancelamentos.map(({ autorizacao }) => autorizacao)].filter(daUnidade),
  };
}

function podeExcluir({ unidade, moradores, veiculos }: UnidadeResponseDTO): boolean {
  const historico = Object.values(listarDaUnidade(chaveDaUnidade(unidade)));
  return moradores.length === 0 && veiculos.length === 0 && historico.every((lista) => lista.length === 0);
}

export async function buscarPaginaDaUnidade(chave: string): Promise<PaginaDaUnidadeResponseDTO | null> {
  await esperar();
  const unidade = achar(chave);
  if (!unidade) return null;
  const { entradas, encomendasPendentes, encomendasRetiradas } = listarDaUnidade(chave);
  return {
    unidade,
    entradas,
    encomendasPendentes,
    encomendasRetiradas,
    podeExcluir: podeExcluir(unidade),
    unidades: [...REGISTROS_DA_SESSAO.unidades],
    bloqueios: listarBloqueios(),
  };
}

export async function cadastrarUnidade(
  { unidade, ramal, vagas, titular }: CadastrarUnidadeRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  await esperar();
  exigirSindico(usuario);
  const sessao = REGISTROS_DA_SESSAO;
  if (achar(chaveDaUnidade(unidade)) || sessao.unidades.some((existente) => existente.ramal === ramal)) {
    throw new Error('A unidade ou o ramal já existe.');
  }

  const cadastrada: UnidadeResponseDTO = {
    unidade,
    ramal,
    vagas,
    veiculos: [],
    moradores: titular ? [{ ...titular, titular: true }] : [],
  };
  sessao.unidades = ordenarUnidades([...sessao.unidades, cadastrada]);
  anotar(unidade, { acao: 'Cadastrou a unidade' }, usuario);
  return cadastrada;
}

async function alterar(
  chave: string,
  usuario: UsuarioResponseDTO,
  anotacao: Anotacao | ((atual: UnidadeResponseDTO) => Anotacao),
  mudar: (atual: UnidadeResponseDTO) => Partial<UnidadeResponseDTO>,
): Promise<UnidadeResponseDTO> {
  await esperar();
  exigirSindico(usuario);
  const atual = exigirUnidade(chave);
  const alterada = { ...atual, ...mudar(atual) };
  const sessao = REGISTROS_DA_SESSAO;
  sessao.unidades = sessao.unidades.map((unidade) => (unidade === atual ? alterada : unidade));
  anotar(atual.unidade, typeof anotacao === 'function' ? anotacao(atual) : anotacao, usuario);
  return alterada;
}

export function guardarMorador(
  chave: string,
  dados: GuardarMoradorRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  const { nomeAtual, nome } = dados;
  const anotacao = ({ moradores }: UnidadeResponseDTO) => ({ acao: descreverGravacao(moradores, dados), alvo: nome });
  return alterar(chave, usuario, anotacao, ({ moradores }) => {
    if (nomeAtual && !moradores.some((morador) => morador.nome === nomeAtual)) {
      throw new Error('A pessoa não mora mais na unidade.');
    }
    if (moradores.some((morador) => morador.nome !== nomeAtual && mesmoNome(morador.nome, nome))) {
      throw new Error('A pessoa já mora na unidade.');
    }
    return { moradores: comMorador(moradores, dados) };
  });
}

export function removerMorador(
  chave: string,
  { nome, novoTitular }: RemoverMoradorRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  return alterar(chave, usuario, { acao: 'Removeu o cadastro de', alvo: nome }, ({ moradores }) => {
    const assume = moradores.some((morador) => morador.nome === novoTitular && morador.nome !== nome);
    if (precisaDeNovoTitular(moradores, nome) && !assume) throw new Error('Escolha quem passa a ser titular.');
    return { moradores: semMorador(moradores, nome, novoTitular) };
  });
}

export function guardarVeiculo(
  chave: string,
  { placaAtual, ...veiculo }: GuardarVeiculoRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  const anotacao = { acao: `${placaAtual ? 'Editou' : 'Adicionou'} o veículo`, alvo: veiculo.placa };
  return alterar(chave, usuario, anotacao, ({ veiculos }) => {
    const mudouAPlaca = !mesmaPlaca(placaAtual, veiculo.placa);
    const usadas = REGISTROS_DA_SESSAO.unidades.flatMap((unidade) => unidade.veiculos.map(({ placa }) => placa));
    if (mudouAPlaca && usadas.some((placa) => mesmaPlaca(placa, veiculo.placa))) {
      throw new Error('A placa já está em uma unidade.');
    }
    if (mudouAPlaca && listarBloqueios().some(({ placa }) => mesmaPlaca(placa, veiculo.placa))) {
      throw new Error('A placa está bloqueada.');
    }
    return {
      veiculos: placaAtual
        ? veiculos.map((existente) => (mesmaPlaca(existente.placa, placaAtual) ? veiculo : existente))
        : [...veiculos, veiculo],
    };
  });
}

export function removerVeiculo(
  chave: string,
  placa: string,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  return alterar(chave, usuario, { acao: 'Removeu o veículo', alvo: formatarPlaca(placa) }, ({ veiculos }) => ({
    veiculos: veiculos.filter((veiculo) => !mesmaPlaca(veiculo.placa, placa)),
  }));
}

export function editarUnidade(
  chave: string,
  dados: EditarUnidadeRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  return alterar(chave, usuario, { acao: 'Editou a unidade' }, (atual) => {
    if (REGISTROS_DA_SESSAO.unidades.some((unidade) => unidade !== atual && unidade.ramal === dados.ramal)) {
      throw new Error('O ramal já é de outra unidade.');
    }
    return dados;
  });
}

export async function excluirUnidade(chave: string, usuario: UsuarioResponseDTO): Promise<void> {
  await esperar();
  exigirSindico(usuario);
  const excluida = exigirUnidade(chave);
  if (!podeExcluir(excluida)) throw new Error('A unidade tem moradores, veículos ou histórico.');
  const sessao = REGISTROS_DA_SESSAO;
  sessao.unidades = sessao.unidades.filter((unidade) => unidade !== excluida);
  anotar(excluida.unidade, { acao: 'Excluiu a unidade' }, usuario);
}
