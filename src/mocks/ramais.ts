import type { Unidade } from '@/types/unidade';

const PREFIXO_DO_BLOCO: Record<string, string> = { A: '1', B: '2', C: '3' };

export function ramalFicticio(unidade: Unidade): string {
  if ('casa' in unidade) return `4${unidade.casa.padStart(3, '0')}`;
  return `${PREFIXO_DO_BLOCO[unidade.bloco] ?? ''}${unidade.apartamento}`;
}
