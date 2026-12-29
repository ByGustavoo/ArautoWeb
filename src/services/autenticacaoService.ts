import { clienteHttp } from '@/api/clienteHttp';
import { rotasApi } from '@/api/rotasApi';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { UsuarioGuardado } from '@/mocks/usuarios';
import type {
  LoginRequestDTO,
  LoginResponseDTO,
  NovaSenhaRequestDTO,
  UsuarioResponseDTO,
} from '@/types/dto/usuario';
import { assumirTurnoVago } from './passagemDeTurnoService';
import { esquecerPedidoDeSenha } from './pedidosDeSenhaService';

function montarUsuarioDeExemplo(usuario: UsuarioResponseDTO): UsuarioGuardado {
  return {
    ...usuario,
    ativo: true,
    cadastro: { por: null, em: AGORA_FICTICIO },
    desativacao: null,
    ultimoAcesso: null,
    senha: '',
    senhaProvisoria: false,
    nomesAnteriores: [],
  };
}

export function abrirNosDadosDeExemplo(usuario: UsuarioResponseDTO): void {
  const sessao = REGISTROS_DA_SESSAO;
  const conhecido = sessao.usuarios.some(({ id }) => id === usuario.id);
  const usuarios = conhecido ? sessao.usuarios : [...sessao.usuarios, montarUsuarioDeExemplo(usuario)];
  sessao.usuarios = usuarios.map((guardado) =>
    guardado.id === usuario.id ? { ...guardado, ultimoAcesso: AGORA_FICTICIO, senhaProvisoria: false } : guardado,
  );
  esquecerPedidoDeSenha(usuario.id);
  assumirTurnoVago(usuario);
}

export function buscarSessao(automatica: boolean): Promise<UsuarioResponseDTO | null> {
  return clienteHttp.get<UsuarioResponseDTO | null>(rotasApi.sessao.atual, { automatica });
}

export async function retomarSessao(): Promise<UsuarioResponseDTO | null> {
  const usuario = await buscarSessao(false);
  if (usuario) abrirNosDadosDeExemplo(usuario);
  return usuario;
}

export async function autenticar(dados: LoginRequestDTO): Promise<LoginResponseDTO> {
  const resposta = await clienteHttp.post<LoginResponseDTO>(rotasApi.sessao.atual, dados);
  if (!resposta.senhaProvisoria) abrirNosDadosDeExemplo(resposta.usuario);
  return resposta;
}

export async function criarSenha(dados: NovaSenhaRequestDTO): Promise<UsuarioResponseDTO> {
  const { usuario } = await clienteHttp.post<LoginResponseDTO>(rotasApi.sessao.senha, dados);
  REGISTROS_DA_SESSAO.acoesEmUsuarios.push({
    acao: 'Criou a própria senha',
    alvo: null,
    por: usuario.nome,
    em: AGORA_FICTICIO,
  });
  abrirNosDadosDeExemplo(usuario);
  return usuario;
}

export async function encerrarSessao(): Promise<void> {
  await clienteHttp.delete(rotasApi.sessao.atual);
}
