import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { normalizarTexto } from '@/utils/normalizarTexto';

function compactar(texto: string): string {
  return normalizarTexto(texto).replace(/[^a-z0-9]/g, '');
}

export function unidadeCombina(unidade: Unidade, texto: string): boolean {
  const procurado = compactar(texto);
  const inteira = compactar(chaveDaUnidade(unidade));
  const semZeros = 'casa' in unidade ? `casa${unidade.casa.replace(/^0+/, '')}` : inteira;
  return inteira.includes(procurado) || semZeros.includes(procurado);
}
