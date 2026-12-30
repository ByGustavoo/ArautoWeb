import { useRef } from 'react';

export function useDadosVisiveis<T>(dados: T | null, falhou: boolean): T | null {
  const anteriores = useRef<T | null>(null);
  if (dados) anteriores.current = dados;
  return dados ?? (falhou ? null : anteriores.current);
}
