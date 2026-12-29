import type { LoginRequestDTO, PedidoDeSenhaRequestDTO } from '@/types/dto/usuario';

export type ErrosLogin = Partial<Record<keyof LoginRequestDTO, string>>;

const normalizarNomeDeUsuario = (usuario: string) => usuario.trim().toLowerCase();

const conferirNomeDeUsuario = (usuario: string) => (usuario.trim() ? undefined : 'Digite o seu usuário.');

export function normalizarLogin({ usuario, senha }: LoginRequestDTO): LoginRequestDTO {
  return { usuario: normalizarNomeDeUsuario(usuario), senha };
}

export function normalizarPedidoDeSenha({ usuario }: PedidoDeSenhaRequestDTO): PedidoDeSenhaRequestDTO {
  return { usuario: normalizarNomeDeUsuario(usuario) };
}

export function validarPedidoDeSenha({ usuario }: PedidoDeSenhaRequestDTO): string | undefined {
  return conferirNomeDeUsuario(usuario);
}

export function validarLogin({ usuario, senha }: LoginRequestDTO): ErrosLogin {
  const erros: ErrosLogin = {};
  const erroNoUsuario = conferirNomeDeUsuario(usuario);
  if (erroNoUsuario) erros.usuario = erroNoUsuario;
  if (!senha.trim()) erros.senha = 'Digite a sua senha.';
  return erros;
}
