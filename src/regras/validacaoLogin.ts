import type { LoginRequestDTO } from '@/types/dto/usuario';

export type ErrosLogin = Partial<Record<keyof LoginRequestDTO, string>>;

export function normalizarLogin({ usuario, senha }: LoginRequestDTO): LoginRequestDTO {
  return { usuario: usuario.trim().toLowerCase(), senha };
}

export function validarLogin({ usuario, senha }: LoginRequestDTO): ErrosLogin {
  const erros: ErrosLogin = {};
  if (!usuario.trim()) erros.usuario = 'Digite o seu usuário.';
  if (!senha.trim()) erros.senha = 'Digite a sua senha.';
  return erros;
}
