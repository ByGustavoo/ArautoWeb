import type { UsuarioResponseDTO } from './usuario';

export interface PrepararSistemaRequestDTO {
  condominio: string;
  sindicos: string[];
  porteiros: string[];
}

export interface SessaoResponseDTO {
  preparado: boolean;
  usuario: UsuarioResponseDTO | null;
}

export type QuemPodeEntrarResponseDTO = Pick<UsuarioResponseDTO, 'id' | 'nome' | 'perfil'>;
