export function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function ehPlacaAntiga(placa: string): boolean {
  return /^[A-Z]{3}\d{4}$/.test(normalizarPlaca(placa));
}

export function placaValida(placa: string): boolean {
  return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizarPlaca(placa));
}

export function formatarPlaca(placa: string): string {
  const letras = normalizarPlaca(placa);
  return ehPlacaAntiga(letras) ? `${letras.slice(0, 3)}-${letras.slice(3)}` : letras;
}
