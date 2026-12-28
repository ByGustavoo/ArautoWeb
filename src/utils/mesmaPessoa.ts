import { normalizarTexto } from './normalizarTexto';
import { normalizarPlaca } from './placas';

export function mesmoNome(a: string | null, b: string | null): boolean {
  return a !== null && b !== null && normalizarTexto(a) === normalizarTexto(b);
}

export function mesmaPlaca(a: string | null, b: string | null): boolean {
  return a !== null && b !== null && normalizarPlaca(a) === normalizarPlaca(b);
}
