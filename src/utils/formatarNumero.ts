const NUMERO = new Intl.NumberFormat('pt-BR');

export function formatarNumero(numero: number): string {
  return NUMERO.format(numero);
}
