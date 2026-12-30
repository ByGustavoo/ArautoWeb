import { criarCorpo } from './corpo';
import type { Pose } from './corpo';
import { LARGURA_DO_VEICULO, meioComprimento } from './estacionamento';
import { UNIDADE, face, linha, projetar } from './geometria';
import type { Ponto } from './geometria';
import { X_DA_CANCELA } from './roteiro';

const ESPACO_SVG = 'http://www.w3.org/2000/svg';
const ESCALA_DO_CAMINHO = 100;

export interface ModeloDeVeiculo {
  cor: string;
  furgao?: boolean;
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

export function desenharVeiculo({ cor, furgao = false }: ModeloDeVeiculo, pose: Pose, farol: boolean): string {
  const { ponto, plano, paredes, bloco } = criarCorpo(pose);
  const metade = meioComprimento(furgao);
  const largura = LARGURA_DO_VEICULO;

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
        const [cx, cy] = projetar(...ponto(posicao * metade, lado, 0.15));
        return (
          `<ellipse cx="${cx}" cy="${cy}" rx="4.2" ry="5" fill="#1b2034"/>` +
          `<ellipse cx="${cx}" cy="${cy}" rx="1.7" ry="2.1" fill="#aeb8d6"/>`
        );
      })
      .join('');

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
    ? bloco({ tras: -metade + 0.02, frente: metade - 0.42, lateral: largura - 0.02, base: 0.5, topo: 1.08, cor })
    : paredes({ tras: -0.6, frente: 0.38, lateral: largura - 0.06, base: 0.5, topo: 0.84, cor: '#33427c' }) +
      plano(-0.52, 0.28, largura - 0.08, 0.84, cor);

  return (
    sombra +
    facho +
    paredes({ tras: -metade, frente: metade, lateral: largura, base: 0.12, topo: 0.5, cor }, ({ ehPonta, distancia }) =>
      ehPonta ? luzes(distancia) : rodas(distancia),
    ) +
    plano(-metade, metade, largura, 0.5, cor) +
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
