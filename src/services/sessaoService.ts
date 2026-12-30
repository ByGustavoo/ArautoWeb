import { escreverQuemEntrou, lerQuemEntrou } from '@/mocks/cadastroGuardado';
import { REGISTROS_DA_SESSAO, guardarCadastro } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { UsuarioGuardado } from '@/mocks/usuarios';
import { conferirPreparacao } from '@/regras/preparacao';
import { cargoDo, ehSindico } from '@/regras/usuarios';
import type { PrepararSistemaRequestDTO, QuemPodeEntrarResponseDTO, SessaoResponseDTO } from '@/types/dto/sessao';
import type { PerfilUsuario, UsuarioResponseDTO } from '@/types/dto/usuario';
import { assumirPortaria } from './passagemDeTurnoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

const paraResposta = ({ id, nome, perfil, cargo, turno }: UsuarioGuardado): UsuarioResponseDTO => ({
  id,
  nome,
  perfil,
  cargo,
  turno,
});

const acharAtivo = (idUsuario: string | null) =>
  REGISTROS_DA_SESSAO.usuarios.find(({ id, ativo }) => ativo && id === idUsuario) ?? null;

export async function retomarSessao(): Promise<SessaoResponseDTO> {
  const { preparado } = REGISTROS_DA_SESSAO;
  const usuario = preparado ? acharAtivo(lerQuemEntrou()) : null;
  return { preparado, usuario: usuario && paraResposta(usuario) };
}

export async function prepararSistema(dados: PrepararSistemaRequestDTO): Promise<void> {
  await esperar();
  const sessao = REGISTROS_DA_SESSAO;
  if (sessao.preparado) throw new Error('O sistema já foi preparado.');
  const erro = conferirPreparacao(dados);
  if (erro) throw new Error(erro);

  const cadastrar = (nomes: string[], perfil: PerfilUsuario) => nomes.map((nome) => ({ nome, perfil }));
  const pessoas = [...cadastrar(dados.sindicos, 'SINDICO'), ...cadastrar(dados.porteiros, 'PORTEIRO')];
  sessao.usuarios = pessoas.map(({ nome, perfil }, indice) => ({
    id: `usuario-${indice + 1}`,
    nome,
    perfil,
    cargo: cargoDo(perfil),
    turno: null,
    ativo: true,
    cadastro: { por: null, em: AGORA_FICTICIO },
    desativacao: null,
    ultimoAcesso: null,
    nomesAnteriores: [],
  }));
  sessao.condominio = {
    nome: dados.condominio,
    cadastro: { por: dados.sindicos[0] ?? '', em: AGORA_FICTICIO },
    mudanca: null,
  };
  sessao.turno = null;
  sessao.preparado = true;
  guardarCadastro();
}

export async function buscarQuemPodeEntrar(): Promise<QuemPodeEntrarResponseDTO[]> {
  await esperar();
  return REGISTROS_DA_SESSAO.usuarios
    .filter(({ ativo }) => ativo)
    .map(({ id, nome, perfil }) => ({ id, nome, perfil }));
}

export async function abrirSessao(idUsuario: string): Promise<UsuarioResponseDTO> {
  await esperar();
  const usuario = acharAtivo(idUsuario);
  if (!usuario) throw new Error('Esta pessoa não pode mais entrar.');
  const sessao = REGISTROS_DA_SESSAO;
  sessao.usuarios = sessao.usuarios.map((guardado) =>
    guardado.id === idUsuario ? { ...guardado, ultimoAcesso: AGORA_FICTICIO } : guardado,
  );
  if (!ehSindico(usuario)) assumirPortaria(usuario);
  guardarCadastro();
  escreverQuemEntrou(idUsuario);
  return paraResposta(usuario);
}

export function encerrarSessao(): void {
  escreverQuemEntrou(null);
}
