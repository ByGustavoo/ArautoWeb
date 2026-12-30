import { face } from './geometria';
import type { Ponto } from './geometria';

export interface Pose {
  x: number;
  y: number;
  angulo: number;
}

interface Bloco {
  tras: number;
  frente: number;
  lateral: number;
  base: number;
  topo: number;
  cor: string;
}

export interface LadoVisivel {
  ehPonta: boolean;
  distancia: number;
}

function escurecer(cor: string, brilho: number): string {
  const numero = parseInt(cor.slice(1), 16);
  const canais = [numero >> 16, (numero >> 8) & 255, numero & 255].map((canal) => Math.round(canal * brilho));
  return `rgb(${canais.join(',')})`;
}

export function criarCorpo({ x, y, angulo }: Pose) {
  const cosseno = Math.cos(angulo);
  const seno = Math.sin(angulo);

  const ponto = (frente: number, lado: number, z = 0): [number, number, number] => [
    x + frente * cosseno - lado * seno,
    y + frente * seno + lado * cosseno,
    z,
  ];

  const plano = (tras: number, frente: number, lateral: number, z: number, cor: string) => {
    const cantos: Ponto[] = [
      ponto(tras, -lateral, z),
      ponto(frente, -lateral, z),
      ponto(frente, lateral, z),
      ponto(tras, lateral, z),
    ];
    return face(cantos, cor);
  };

  const paredes = (
    { tras, frente, lateral, base, topo, cor }: Bloco,
    detalhar: (lado: LadoVisivel) => string = () => '',
  ) => {
    const lados = [
      { normal: [1, 0], de: [frente, -lateral], ate: [frente, lateral] },
      { normal: [-1, 0], de: [tras, lateral], ate: [tras, -lateral] },
      { normal: [0, 1], de: [frente, lateral], ate: [tras, lateral] },
      { normal: [0, -1], de: [tras, -lateral], ate: [frente, -lateral] },
    ] as const;
    return lados
      .map(({ normal: [nf, nl], de, ate }) => {
        const nx = nf * cosseno - nl * seno;
        const ny = nf * seno + nl * cosseno;
        if (nx + ny <= 0.02) return '';
        const parede = face(
          [ponto(...de, base), ponto(...ate, base), ponto(...ate, topo), ponto(...de, topo)],
          escurecer(cor, 0.74 + 0.16 * Math.max(0, nx)),
        );
        const ehPonta = nf !== 0;
        return parede + detalhar({ ehPonta, distancia: ehPonta ? de[0] : de[1] });
      })
      .join('');
  };

  const bloco = (medidas: Bloco) =>
    paredes(medidas) + plano(medidas.tras, medidas.frente, medidas.lateral, medidas.topo, medidas.cor);

  return { ponto, plano, paredes, bloco };
}
