const RAZAO_AUREA = 0.618034;

export function variar(indice: number, minimo: number, maximo: number): number {
  const fracao = ((indice + 1) * RAZAO_AUREA) % 1;
  return Math.round(minimo + fracao * (maximo - minimo));
}
