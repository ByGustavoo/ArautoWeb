import type { Unidade } from '@/types/unidade';
import { normalizarTexto } from './normalizarTexto';

export function chaveDaUnidade(unidade: Unidade): string {
  const texto = 'casa' in unidade ? `casa ${unidade.casa}` : `${unidade.bloco} ${unidade.apartamento}`;
  return normalizarTexto(texto).replace(/[^a-z0-9]+/g, '-');
}
