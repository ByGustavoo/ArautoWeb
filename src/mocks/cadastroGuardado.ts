import { CHAVE_DE_QUEM_ENTROU, CHAVE_DO_CADASTRO } from '@/constants/aplicacao';
import type { CondominioResponseDTO } from '@/types/dto/condominio';
import type { TurnoResponseDTO } from '@/types/dto/portaria';
import type { UsuarioGuardado } from './usuarios';

export interface CadastroGuardado {
  condominio: CondominioResponseDTO;
  usuarios: UsuarioGuardado[];
  turno: TurnoResponseDTO | null;
}

function tentar<T>(acao: () => T): T | null {
  try {
    return acao();
  } catch {
    return null;
  }
}

export function lerCadastro(): CadastroGuardado | null {
  const cadastro = tentar(
    () => JSON.parse(window.localStorage.getItem(CHAVE_DO_CADASTRO) ?? 'null') as Partial<CadastroGuardado> | null,
  );
  if (!cadastro?.condominio?.nome || !Array.isArray(cadastro.usuarios)) return null;
  return { condominio: cadastro.condominio, usuarios: cadastro.usuarios, turno: cadastro.turno ?? null };
}

export function escreverCadastro({ condominio, usuarios, turno }: CadastroGuardado): void {
  tentar(() => window.localStorage.setItem(CHAVE_DO_CADASTRO, JSON.stringify({ condominio, usuarios, turno })));
}

export function lerQuemEntrou(): string | null {
  return tentar(() => window.sessionStorage.getItem(CHAVE_DE_QUEM_ENTROU));
}

export function escreverQuemEntrou(idUsuario: string | null): void {
  tentar(() =>
    idUsuario
      ? window.sessionStorage.setItem(CHAVE_DE_QUEM_ENTROU, idUsuario)
      : window.sessionStorage.removeItem(CHAVE_DE_QUEM_ENTROU),
  );
}
