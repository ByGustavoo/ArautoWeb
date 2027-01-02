export const CURVA_DE_SAIDA = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const CURVA_COM_SALTO = 'cubic-bezier(0.34, 1.42, 0.54, 1)';

export function semMovimento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
