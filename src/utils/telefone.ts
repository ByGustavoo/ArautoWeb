const DIGITOS_DO_TELEFONE = 11;

export function digitosDoTelefone(texto: string): string {
  return texto.replace(/\D/g, '').slice(0, DIGITOS_DO_TELEFONE);
}

export function telefoneValido(texto: string): boolean {
  return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(texto.replace(/\D/g, ''));
}

export function formatarTelefone(texto: string): string {
  const digitos = digitosDoTelefone(texto);
  if (digitos.length <= 2) return digitos;
  const numero = digitos.slice(2);
  const corte = numero.length > 8 ? 5 : 4;
  const final = numero.length > corte ? `-${numero.slice(corte)}` : '';
  return `(${digitos.slice(0, 2)}) ${numero.slice(0, corte)}${final}`;
}
