import { UNIDADE, face, linha, projetar } from './geometria';
import type { Ponto } from './geometria';
import { X_DA_CANCELA } from './roteiro';

const ESPACO_SVG = 'http://www.w3.org/2000/svg';
const ESCALA_DO_CAMINHO = 100;

export interface ModeloDeVeiculo {
  cor: string;
  furgao?: boolean;
}

export interface Pose {
  x: number;
  y: number;
  angulo: number;
}

export type Percurso = (parte: number, emRe?: boolean) => Pose;

export function criarPercurso(tracado: string): Percurso {
  const caminho = document.createElementNS(ESPACO_SVG, 'path');
  caminho.setAttribute(
    'd',
    tracado.replace(/-?\d+(\.\d+)?/g, (numero) => String(Number(numero) * ESCALA_DO_CAMINHO)),
  );
  const comprimento = caminho.getTotalLength();
  return (parte, emRe = false) => {
    const distancia = Math.min(1, Math.max(0, parte)) * comprimento;
    const ponto = caminho.getPointAtLength(distancia);
    const antes = caminho.getPointAtLength(Math.max(0, distancia - 1));
    const depois = caminho.getPointAtLength(Math.min(comprimento, distancia + 1));
    return {
      x: ponto.x / ESCALA_DO_CAMINHO,
      y: ponto.y / ESCALA_DO_CAMINHO,
      angulo: Math.atan2(depois.y - antes.y, depois.x - antes.x) + (emRe ? Math.PI : 0),
    };
  };
}

function escurecer(cor: string, brilho: number): string {
  const numero = parseInt(cor.slice(1), 16);
  const canais = [numero >> 16, (numero >> 8) & 255, numero & 255].map((canal) => Math.round(canal * brilho));
  return `rgb(${canais.join(',')})`;
}

export function desenharVeiculo({ cor, furgao = false }: ModeloDeVeiculo, { x, y, angulo }: Pose, farol: boolean): string {
  const cosseno = Math.cos(angulo);
  const seno = Math.sin(angulo);
  const metade = furgao ? 1.02 : 0.9;
  const largura = 0.42;
  const ponto = (frente: number, lado: number, z = 0): Ponto => [
    x + frente * cosseno - lado * seno,
    y + frente * seno + lado * cosseno,
    z,
  ];

  const luzes = (frente: number) =>
    [-1, 1]
      .map((lado) =>
        face(
          [
            ponto(frente, lado * 0.36, 0.3),
            ponto(frente, lado * 0.2, 0.3),
            ponto(frente, lado * 0.2, 0.41),
            ponto(frente, lado * 0.36, 0.41),
          ],
          frente > 0 ? '#fff1bf' : '#d8282f',
        ),
      )
      .join('');

  const rodas = (lado: number) =>
    [-0.58, 0.58]
      .map((posicao) => {
        const [cx, cy] = projetar(...(ponto(posicao * metade, lado, 0.15) as [number, number, number]));
        return (
          `<ellipse cx="${cx}" cy="${cy}" rx="4.2" ry="5" fill="#1b2034"/>` +
          `<ellipse cx="${cx}" cy="${cy}" rx="1.7" ry="2.1" fill="#aeb8d6"/>`
        );
      })
      .join('');

  const volume = (
    tras: number,
    frente: number,
    lateral: number,
    base: number,
    topo: number,
    corDasLaterais: string,
    detalhes: boolean,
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
          escurecer(corDasLaterais, 0.74 + 0.16 * Math.max(0, nx)),
        );
        if (!detalhes) return parede;
        return parede + (nf !== 0 ? luzes(de[0]) : rodas(de[1]));
      })
      .join('');
  };

  const teto = (tras: number, frente: number, lateral: number, z: number) =>
    face([ponto(tras, -lateral, z), ponto(frente, -lateral, z), ponto(frente, lateral, z), ponto(tras, lateral, z)], cor);

  const sombra = face(
    [
      ponto(-metade - 0.02, -largura + 0.02),
      ponto(metade + 0.1, -largura + 0.02),
      ponto(metade + 0.1, largura + 0.1),
      ponto(-metade - 0.02, largura + 0.1),
    ],
    'sombra-do-carro',
  );
  const facho = farol
    ? `<g class="noturno" clip-path="url(#maquete-terreno)">${face(
        [ponto(metade, -0.3), ponto(metade + 2.3, -0.8), ponto(metade + 2.3, 0.8), ponto(metade, 0.3)],
        '#ffe9a8',
        'fill-opacity=".22"',
      )}</g>`
    : '';
  const cabine = furgao
    ? volume(-metade + 0.02, metade - 0.42, largura - 0.02, 0.5, 1.08, cor, false) +
      teto(-metade + 0.02, metade - 0.42, largura - 0.02, 1.08)
    : volume(-0.6, 0.38, largura - 0.06, 0.5, 0.84, '#33427c', false) + teto(-0.52, 0.28, largura - 0.08, 0.84);

  return (
    sombra +
    facho +
    volume(-metade, metade, largura, 0.12, 0.5, cor, true) +
    teto(-metade, metade, largura, 0.5) +
    cabine
  );
}

export function desenharCancela(abertura: number): string {
  const x = X_DA_CANCELA;
  const y = 10.7;
  const angulo = abertura * 1.32;
  const naHaste = (distancia: number): Ponto => [
    x,
    y + distancia * Math.cos(angulo),
    0.82 + distancia * Math.sin(angulo),
  ];
  const [bx, by] = projetar(x, y);
  const faixas = [0, 1, 2, 3]
    .map(
      (indice) =>
        `<path d="${linha([naHaste(0.3 + indice * 0.58), naHaste(0.58 + indice * 0.58)])}" stroke="#e5484d" stroke-width="5.5"/>`,
    )
    .join('');
  return (
    `<path d="M${bx} ${by}v-${0.98 * UNIDADE}" stroke="var(--maquete-beiral)" stroke-width="8"/>` +
    `<path d="${linha([naHaste(0), naHaste(2.5)])}" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>` +
    faixas +
    `<circle cx="${bx}" cy="${by - 1.02 * UNIDADE}" r="3.4" fill="${abertura > 0.5 ? '#2fd99a' : '#ff6b6b'}"/>`
  );
}
