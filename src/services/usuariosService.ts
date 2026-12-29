import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { UsuarioGuardado } from '@/mocks/usuarios';
import { cargoDo, ehSindico, gerarSenha, lerUsuario, ordenarUsuarios, validarUsuario } from '@/regras/usuarios';
import type {
  GuardarUsuarioRequestDTO,
  SenhaProvisoriaResponseDTO,
  UsuarioDoSistemaResponseDTO,
  UsuarioResponseDTO,
  UsuariosDoSistemaResponseDTO,
} from '@/types/dto/usuario';
import { tirarDoTurno, trocarNomeNoTurno } from './passagemDeTurnoService';
import { esquecerPedidoDeSenha, listarPedidosDeSenha } from './pedidosDeSenhaService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

const sortear = (limite: number) => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % limite;

function exigirSindico(usuario: UsuarioResponseDTO): void {
  if (!ehSindico(usuario)) throw new Error('Só o síndico pode ver e mudar os usuários.');
}

function semSenha({ senha: _senha, senhaProvisoria: _provisoria, nomesAnteriores: _nomes, ...dados }: UsuarioGuardado): UsuarioDoSistemaResponseDTO {
  return dados;
}

function achar(idUsuario: string): UsuarioGuardado {
  const usuario = REGISTROS_DA_SESSAO.usuarios.find(({ id }) => id === idUsuario);
  if (!usuario) throw new Error('O usuário não existe.');
  return usuario;
}

function acharAtivo(idUsuario: string): UsuarioGuardado {
  const usuario = achar(idUsuario);
  if (!usuario.ativo) throw new Error('O usuário está desativado.');
  return usuario;
}

function trocar(idUsuario: string, mudanca: Partial<UsuarioGuardado>): UsuarioGuardado {
  const trocado = { ...achar(idUsuario), ...mudanca };
  const sessao = REGISTROS_DA_SESSAO;
  sessao.usuarios = sessao.usuarios.map((usuario) => (usuario.id === idUsuario ? trocado : usuario));
  return trocado;
}

function anotar(acao: string, alvo: string, { nome }: UsuarioResponseDTO): void {
  REGISTROS_DA_SESSAO.acoesEmUsuarios.push({ acao, alvo, por: nome, em: AGORA_FICTICIO });
}

function conferir(dados: GuardarUsuarioRequestDTO, idAtual: string | null): void {
  const formulario = lerUsuario({ ...dados, id: idAtual ?? '', cargo: '' });
  const [erro] = Object.values(validarUsuario(formulario, REGISTROS_DA_SESSAO.usuarios, idAtual));
  if (erro) throw new Error(erro);
}

export async function buscarUsuarios(autor: UsuarioResponseDTO): Promise<UsuariosDoSistemaResponseDTO> {
  await esperar();
  exigirSindico(autor);
  const { usuarios, turno } = REGISTROS_DA_SESSAO;
  return { usuarios: ordenarUsuarios(usuarios).map(semSenha), turnoAtual: turno, pedidosDeSenha: listarPedidosDeSenha() };
}

export async function criarUsuario(
  dados: GuardarUsuarioRequestDTO,
  autor: UsuarioResponseDTO,
): Promise<SenhaProvisoriaResponseDTO> {
  await esperar();
  exigirSindico(autor);
  conferir(dados, null);
  const { usuarios } = REGISTROS_DA_SESSAO;
  const criado: UsuarioGuardado = {
    ...dados,
    id: `usuario-${usuarios.length + 1}`,
    cargo: cargoDo(dados.perfil),
    ativo: true,
    cadastro: { por: autor.nome, em: AGORA_FICTICIO },
    desativacao: null,
    ultimoAcesso: null,
    senha: gerarSenha(sortear),
    senhaProvisoria: true,
    nomesAnteriores: [],
  };
  REGISTROS_DA_SESSAO.usuarios = [...usuarios, criado];
  anotar('Criou o usuário de', criado.nome, autor);
  return { idUsuario: criado.id, senha: criado.senha };
}

export async function editarUsuario(
  idUsuario: string,
  dados: GuardarUsuarioRequestDTO,
  autor: UsuarioResponseDTO,
): Promise<UsuarioDoSistemaResponseDTO> {
  await esperar();
  exigirSindico(autor);
  const atual = acharAtivo(idUsuario);
  conferir(dados, idUsuario);
  if (idUsuario === autor.id && dados.perfil !== atual.perfil) throw new Error('Você não pode mudar o próprio perfil.');

  const mudouONome = dados.nome !== atual.nome;
  const editado = trocar(idUsuario, {
    ...dados,
    cargo: dados.perfil === atual.perfil ? atual.cargo : cargoDo(dados.perfil, atual.cargo),
    nomesAnteriores: mudouONome
      ? [...atual.nomesAnteriores.filter((nome) => nome !== dados.nome), atual.nome]
      : atual.nomesAnteriores,
  });
  if (mudouONome) trocarNomeNoTurno(atual.nome, editado.nome);
  if (atual.perfil === 'PORTEIRO' && editado.perfil !== 'PORTEIRO') tirarDoTurno(editado, autor.nome);
  anotar('Editou o usuário de', editado.nome, autor);
  return semSenha(editado);
}

export async function gerarNovaSenha(
  idUsuario: string,
  autor: UsuarioResponseDTO,
): Promise<SenhaProvisoriaResponseDTO> {
  await esperar();
  exigirSindico(autor);
  const { nome } = acharAtivo(idUsuario);
  const { senha } = trocar(idUsuario, { senha: gerarSenha(sortear), senhaProvisoria: true });
  esquecerPedidoDeSenha(idUsuario);
  anotar('Gerou uma nova senha para', nome, autor);
  return { idUsuario, senha };
}

export async function dispensarPedidoDeSenha(idUsuario: string, autor: UsuarioResponseDTO): Promise<void> {
  await esperar();
  exigirSindico(autor);
  const { nome } = acharAtivo(idUsuario);
  esquecerPedidoDeSenha(idUsuario);
  anotar('Dispensou o pedido de senha de', nome, autor);
}

export async function desativarUsuario(idUsuario: string, autor: UsuarioResponseDTO): Promise<void> {
  await esperar();
  exigirSindico(autor);
  if (idUsuario === autor.id) throw new Error('Você não pode desativar o próprio acesso.');
  const usuario = acharAtivo(idUsuario);
  trocar(idUsuario, { ativo: false, desativacao: { por: autor.nome, em: AGORA_FICTICIO } });
  esquecerPedidoDeSenha(idUsuario);
  tirarDoTurno(usuario, autor.nome);
  anotar('Desativou o acesso de', usuario.nome, autor);
}

export async function reativarUsuario(
  idUsuario: string,
  autor: UsuarioResponseDTO,
): Promise<SenhaProvisoriaResponseDTO> {
  await esperar();
  exigirSindico(autor);
  const { nome, ativo } = achar(idUsuario);
  if (ativo) throw new Error('O usuário já está ativo.');
  const { senha } = trocar(idUsuario, {
    ativo: true,
    desativacao: null,
    senha: gerarSenha(sortear),
    senhaProvisoria: true,
  });
  anotar('Reativou o acesso de', nome, autor);
  return { idUsuario, senha };
}
