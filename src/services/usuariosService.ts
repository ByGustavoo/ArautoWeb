import { REGISTROS_DA_SESSAO, guardarCadastro } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { UsuarioGuardado } from '@/mocks/usuarios';
import { cargoDo, ehSindico, lerUsuario, ordenarUsuarios, validarUsuario } from '@/regras/usuarios';
import type {
  GuardarUsuarioRequestDTO,
  UsuarioDoSistemaResponseDTO,
  UsuarioResponseDTO,
  UsuariosDoSistemaResponseDTO,
} from '@/types/dto/usuario';
import { tirarDaPortaria, trocarNomeNoTurno } from './passagemDeTurnoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function exigirSindico(usuario: UsuarioResponseDTO): void {
  if (!ehSindico(usuario)) throw new Error('Só o síndico pode ver e mudar os usuários.');
}

function paraResposta({ nomesAnteriores: _nomes, ...dados }: UsuarioGuardado): UsuarioDoSistemaResponseDTO {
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
  guardarCadastro();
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
  return { usuarios: ordenarUsuarios(usuarios).map(paraResposta), turnoAtual: turno };
}

export async function criarUsuario(
  dados: GuardarUsuarioRequestDTO,
  autor: UsuarioResponseDTO,
): Promise<UsuarioDoSistemaResponseDTO> {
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
    nomesAnteriores: [],
  };
  REGISTROS_DA_SESSAO.usuarios = [...usuarios, criado];
  guardarCadastro();
  anotar('Criou o usuário de', criado.nome, autor);
  return paraResposta(criado);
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
  if (mudouONome) trocarNomeNoTurno(editado);
  if (ehSindico(editado)) tirarDaPortaria(editado);
  guardarCadastro();
  anotar('Editou o usuário de', editado.nome, autor);
  return paraResposta(editado);
}

export async function desativarUsuario(idUsuario: string, autor: UsuarioResponseDTO): Promise<void> {
  await esperar();
  exigirSindico(autor);
  if (idUsuario === autor.id) throw new Error('Você não pode desativar o próprio acesso.');
  const usuario = acharAtivo(idUsuario);
  tirarDaPortaria(usuario);
  trocar(idUsuario, { ativo: false, desativacao: { por: autor.nome, em: AGORA_FICTICIO } });
  anotar('Desativou o acesso de', usuario.nome, autor);
}

export async function reativarUsuario(idUsuario: string, autor: UsuarioResponseDTO): Promise<void> {
  await esperar();
  exigirSindico(autor);
  const { nome, ativo } = achar(idUsuario);
  if (ativo) throw new Error('O usuário já está ativo.');
  trocar(idUsuario, { ativo: true, desativacao: null });
  anotar('Reativou o acesso de', nome, autor);
}
