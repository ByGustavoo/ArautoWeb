import type { TurnoResponseDTO } from './portaria';

export type PerfilUsuario = 'PORTEIRO' | 'SINDICO';

export interface UsuarioResponseDTO {
  id: string;
  nome: string;
  perfil: PerfilUsuario;
  cargo: string;
  turno: string | null;
}

export interface UsuarioDoSistemaResponseDTO extends UsuarioResponseDTO {
  ativo: boolean;
  cadastro: { por: string | null; em: string };
  desativacao: { por: string; em: string } | null;
  ultimoAcesso: string | null;
}

export interface UsuariosDoSistemaResponseDTO {
  usuarios: UsuarioDoSistemaResponseDTO[];
  turnoAtual: TurnoResponseDTO | null;
}

export interface GuardarUsuarioRequestDTO {
  nome: string;
  perfil: PerfilUsuario;
  turno: string | null;
}
