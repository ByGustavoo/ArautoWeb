export interface FilaDeRecados<Recado> {
  recados: Recado[];
  posicao: number;
  resolvido: boolean;
}

export function abrirFila<Recado>(recados: Recado[]): FilaDeRecados<Recado> {
  return { recados, posicao: 0, resolvido: false };
}

export function andarNaFila<Recado>(fila: FilaDeRecados<Recado>, passo: 1 | -1): FilaDeRecados<Recado> {
  const { recados, posicao, resolvido } = fila;
  const restantes = resolvido ? recados.filter((_, indice) => indice !== posicao) : recados;
  if (restantes.length === 0) return abrirFila(restantes);
  const destino = resolvido && passo === 1 ? posicao : posicao + passo;
  return { recados: restantes, posicao: (destino + restantes.length) % restantes.length, resolvido: false };
}
