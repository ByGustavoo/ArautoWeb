const ESPERADOS_QUE_DEIXAM_ESPACO = 2;

export function cabemAsUltimasEntradas(esperados: number): boolean {
  return esperados <= ESPERADOS_QUE_DEIXAM_ESPACO;
}
