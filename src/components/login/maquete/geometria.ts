export type Ponto = readonly [x: number, y: number, z?: number];

export const UNIDADE = 29;

export function projetar(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * UNIDADE * 0.866, (x + y) * UNIDADE * 0.5 - z * UNIDADE];
}

export function coordenada([x, y, z]: Ponto): string {
  return projetar(x, y, z)
    .map((valor) => valor.toFixed(1))
    .join(',');
}

export function linha(pontos: Ponto[]): string {
  return `M${pontos.map(coordenada).join('L')}`;
}

export function poligono(pontos: Ponto[]): string {
  return `${linha(pontos)}z`;
}

function resolverCor(cor: string): string {
  return /^(#|url|rgb)/.test(cor) ? cor : `var(--maquete-${cor})`;
}

export function face(pontos: Ponto[], cor: string, atributos = ''): string {
  return `<path d="${poligono(pontos)}" fill="${resolverCor(cor)}" ${atributos}/>`;
}

export function traco(tracado: string, cor: string, espessura: number, atributos = ''): string {
  return `<path d="${tracado}" fill="none" stroke="${resolverCor(cor)}" stroke-width="${espessura}" ${atributos}/>`;
}

export function chao(x: number, y: number, dx: number, dy: number, cor: string, z = 0): string {
  return face(
    [
      [x, y, z],
      [x + dx, y, z],
      [x + dx, y + dy, z],
      [x, y + dy, z],
    ],
    cor,
  );
}

export function paredeEsquerda(
  x: number,
  y: number,
  z: number,
  largura: number,
  altura: number,
  cor: string,
  atributos = '',
): string {
  return face(
    [
      [x, y, z],
      [x + largura, y, z],
      [x + largura, y, z + altura],
      [x, y, z + altura],
    ],
    cor,
    atributos,
  );
}

export function paredeDireita(
  x: number,
  y: number,
  z: number,
  largura: number,
  altura: number,
  cor: string,
  atributos = '',
): string {
  return face(
    [
      [x, y, z],
      [x, y + largura, z],
      [x, y + largura, z + altura],
      [x, y, z + altura],
    ],
    cor,
    atributos,
  );
}

export type CoresDaCaixa = readonly [topo: string, esquerda: string, direita: string];

export const PAREDE: CoresDaCaixa = ['cobertura', 'parede-esquerda', 'parede-direita'];

export function caixa(
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number,
  [topo, esquerda, direita]: CoresDaCaixa = PAREDE,
): string {
  return (
    paredeEsquerda(x, y + dy, z, dx, dz, esquerda) +
    paredeDireita(x + dx, y, z, dy, dz, direita) +
    chao(x, y, dx, dy, topo, z + dz)
  );
}

export interface Peca {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  desenho: string;
  tipo?: 'torre' | 'arvore';
}

export function ordenarPorProfundidade(pecas: Peca[]): Peca[] {
  const ficaAtras = (a: Peca, b: Peca) => a.x1 <= b.x0 + 0.01 || a.y1 <= b.y0 + 0.01;
  const restantes = [...pecas].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0);
  const ordenadas: Peca[] = [];
  while (restantes.length > 0) {
    const livre = restantes.findIndex(
      (peca) => !restantes.some((outra) => outra !== peca && ficaAtras(outra, peca) && !ficaAtras(peca, outra)),
    );
    ordenadas.push(...restantes.splice(Math.max(0, livre), 1));
  }
  return ordenadas;
}
