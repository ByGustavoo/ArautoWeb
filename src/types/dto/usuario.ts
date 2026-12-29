import type { TurnoResponseDTO } from './portaria';

export type PerfilUsuario = 'PORTEIRO' | 'SINDICO';

export interface LoginRequestDTO {
  usuario: string;
  senha: string;
}

export interface NovaSenhaRequestDTO {
  usuario: string;
  senhaProvisoria: string;
  novaSenha: string;
}

export interface PedidoDeSenhaRequestDTO {
  usuario: string;
}

export interface PedidoDeSenhaResponseDTO {
  idUsuario: string;
  nome: string;
  cargo: string;
  em: string;
}

export interface UsuarioResponseDTO {
  id: string;
  nome: string;
  usuario: string;
  perfil: PerfilUsuario;
  cargo: string;
  turno: string | null;
}

export interface LoginResponseDTO {
  usuario: UsuarioResponseDTO;
  senhaProvisoria: boolean;
}

export interface UsuarioDoSistemaResponseDTO extends UsuarioResponseDTO {
  ativo: boolean;
  cadastro: { por: string | null; em: string };
  desativacao: { por: string; em: string } | null;
  ultimoAcesso: string | null;
}

export interface UsuariosDoSistemaResponseDTO {
  usuarios: UsuarioDoSistemaResponseDTO[];
  turnoAtual: TurnoResponseDTO;
  pedidosDeSenha: PedidoDeSenhaResponseDTO[];
}

export interface GuardarUsuarioRequestDTO {
  nome: string;
  usuario: string;
  perfil: PerfilUsuario;
  turno: string | null;
}

export interface SenhaProvisoriaResponseDTO {
  idUsuario: string;
  senha: string;
}
