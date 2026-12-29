import type { PerfilUsuario } from '@/types/dto/usuario';

export interface UsoDaSessao {
  abertaEm: number;
  ultimoUsoEm: number;
}

const MINUTO_MS = 60_000;
const DURACAO_DO_PORTEIRO_MS = 12 * 60 * MINUTO_MS;
const ESPERA_DO_SINDICO_MS = 30 * MINUTO_MS;

export function motivoDoFimDaSessao(
  perfil: PerfilUsuario,
  { abertaEm, ultimoUsoEm }: UsoDaSessao,
  agora: number,
): string | null {
  const passou = (desde: number, limite: number) => agora - desde >= limite - MINUTO_MS;

  if (perfil === 'PORTEIRO') {
    return passou(abertaEm, DURACAO_DO_PORTEIRO_MS) ? 'Foram 12 horas desde que você entrou.' : null;
  }
  return passou(ultimoUsoEm, ESPERA_DO_SINDICO_MS) ? 'Foram 30 minutos sem uso.' : null;
}
