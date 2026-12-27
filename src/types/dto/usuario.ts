export type PerfilUsuario = 'PORTEIRO' | 'SINDICO';

export interface LoginRequestDTO {
  usuario: string;
  senha: string;
}

export interface UsuarioResponseDTO {
  id: number;
  nome: string;
  usuario: string;
  perfil: PerfilUsuario;
  cargo: string;
  turno: string | null;
}
