import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { UsuarioGuardado } from '@/mocks/usuarios';
import { validarNovaSenha } from '@/regras/usuarios';
import type {
  CriarSenhaRequestDTO,
  LoginRequestDTO,
  LoginResponseDTO,
  UsuarioResponseDTO,
} from '@/types/dto/usuario';
import { assumirTurnoVago } from './passagemDeTurnoService';

const DEMORA_FICTICIA_MS = 600;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export class ErroCredenciais extends Error {
  constructor() {
    super('Usuário ou senha incorretos.');
    this.name = 'ErroCredenciais';
  }
}

function conferirSenha({ usuario, senha }: LoginRequestDTO): UsuarioGuardado {
  const encontrado = REGISTROS_DA_SESSAO.usuarios.find((candidato) => candidato.usuario === usuario && candidato.ativo);
  if (!encontrado || senha !== encontrado.senha) throw new ErroCredenciais();
  return encontrado;
}

function abrirSessao(entrando: UsuarioGuardado): UsuarioResponseDTO {
  const { id, nome, usuario, perfil, cargo, turno } = entrando;
  const sessao = REGISTROS_DA_SESSAO;
  sessao.usuarios = sessao.usuarios.map((guardado) =>
    guardado.id === id ? { ...entrando, ultimoAcesso: AGORA_FICTICIO } : guardado,
  );
  const dados = { id, nome, usuario, perfil, cargo, turno };
  assumirTurnoVago(dados);
  return dados;
}

export async function autenticar(dados: LoginRequestDTO): Promise<LoginResponseDTO> {
  await esperar();
  const encontrado = conferirSenha(dados);
  if (!encontrado.senhaProvisoria) return { usuario: abrirSessao(encontrado), senhaProvisoria: false };
  const { id, nome, usuario, perfil, cargo, turno } = encontrado;
  return { usuario: { id, nome, usuario, perfil, cargo, turno }, senhaProvisoria: true };
}

export async function criarSenha({
  usuario,
  senhaProvisoria,
  novaSenha,
}: CriarSenhaRequestDTO): Promise<UsuarioResponseDTO> {
  await esperar();
  const encontrado = conferirSenha({ usuario, senha: senhaProvisoria });
  const { novaSenha: erro } = validarNovaSenha({ novaSenha, repetida: novaSenha }, senhaProvisoria);
  if (erro || !encontrado.senhaProvisoria) throw new Error(erro ?? 'A senha provisória já foi trocada.');
  REGISTROS_DA_SESSAO.acoesEmUsuarios.push({
    acao: 'Criou a própria senha',
    alvo: null,
    por: encontrado.nome,
    em: AGORA_FICTICIO,
  });
  return abrirSessao({ ...encontrado, senha: novaSenha, senhaProvisoria: false });
}
