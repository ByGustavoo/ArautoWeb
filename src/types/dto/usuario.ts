import type { TurnoResponseDTO } from './portaria';

export type PerfilUsuario = 'PORTEIRO' | 'SINDICO';

export interface LoginRequestDTO {
  usuario: string;
  senha: string;
}

export interface CriarSenhaRequestDTO {
  usuario: string;
  senhaProvisoria: string;
  novaSenha: string;
}

export interface UsuarioResponseDTO {
  id: number;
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
}

export interface GuardarUsuarioRequestDTO {
  nome: string;
  usuario: string;
  perfil: PerfilUsuario;
  turno: string | null;
}

export interface SenhaProvisoriaResponseDTO {
  idUsuario: number;
  senha: string;
}
