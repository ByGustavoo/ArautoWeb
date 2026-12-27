import type { Unidade } from '@/types/unidade';

export function formatarUnidade(unidade: Unidade): string {
  return 'casa' in unidade ? `Casa ${unidade.casa}` : `${unidade.bloco} — ${unidade.apartamento}`;
}
