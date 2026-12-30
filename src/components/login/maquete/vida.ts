import { criarCorpo } from './corpo';
import type { Pose } from './corpo';
import { projetar } from './geometria';

const BRACADAS_POR_SEGUNDO = 5;
const DURACAO_DAS_DUAS_PISCINAS = 16;

interface ModeloDeDuasRodas {
  quadro: { cor: string; lateral: number; base: number; topo: number };
  guidao: { cor: string; tras: number; topo: number };
  roupa: string;
  capacete: string;
  pneu: string;
  bau?: string;
}

const MOTO: ModeloDeDuasRodas = {
  quadro: { cor: '#2b3a78', lateral: 0.1, base: 0.22, topo: 0.48 },
  guidao: { cor: '#e5484d', tras: 0.3, topo: 0.72 },
  roupa: '#ffb224',
  capacete: '#e5484d',
  pneu: '#1b2034',
  bau: '#e5484d',
};

const BICICLETA: ModeloDeDuasRodas = {
  quadro: { cor: '#f7c04a', lateral: 0.03, base: 0.3, topo: 0.36 },
  guidao: { cor: '#5a6796', tras: 0.34, topo: 0.66 },
  roupa: '#f0787b',
  capacete: '#ffffff',
  pneu: 'none',
};

function desenharDuasRodas({ quadro, guidao, roupa, capacete, pneu, bau }: ModeloDeDuasRodas, pose: Pose, pedalada: number) {
  const { ponto, bloco } = criarCorpo(pose);
  const [baseX, baseY] = projetar(pose.x, pose.y);
  const [cabecaX, cabecaY] = projetar(...ponto(0.02, 0, 1.24));

  const roda = (frente: number) => {
    const [cx, cy] = projetar(...ponto(frente, 0, 0.17));
    return (
      `<ellipse cx="${cx}" cy="${cy}" rx="4.4" ry="5.4" fill="${pneu}" stroke="#1b2034" stroke-width="1.6"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="1.4" ry="1.8" fill="#aeb8d6"/>`
    );
  };

  return (
    `<ellipse cx="${baseX + 3}" cy="${baseY + 1}" rx="17" ry="7" fill="var(--maquete-sombra-do-carro)"/>` +
    roda(-0.4) +
    roda(0.42) +
    bloco({ tras: -0.42, frente: 0.42, ...quadro }) +
    bloco({ frente: 0.42, lateral: 0.14, base: quadro.topo, ...guidao }) +
    `<path d="M${baseX} ${baseY - 17}l${2 + Math.sin(pedalada) * 1.6} 8" stroke="#2a3563" stroke-width="3" stroke-linecap="round"/>` +
    bloco({ tras: -0.13, frente: 0.13, lateral: 0.16, base: 0.5, topo: 1.02, cor: roupa }) +
    (bau ? bloco({ tras: -0.52, frente: -0.16, lateral: 0.22, base: 0.52, topo: 1.02, cor: bau }) : '') +
    `<circle cx="${cabecaX}" cy="${cabecaY}" r="4.3" fill="${capacete}"/>` +
    `<path d="M${cabecaX - 3.4} ${cabecaY + 1.4}a4 4 0 0 0 6.8 0z" fill="#16215a"/>`
  );
}

export const desenharMoto = (pose: Pose) => desenharDuasRodas(MOTO, pose, 0);

export const desenharCiclista = (pose: Pose, tempo: number) => desenharDuasRodas(BICICLETA, pose, tempo * 9);

export function desenharCachorro(x: number, y: number, xDoDono: number, tempo: number): string {
  const [px, py] = projetar(x, y);
  const [donoX, donoY] = projetar(xDoDono, y);
  const sentido = x > xDoDono ? 1 : -1;
  const passo = Math.sin(tempo * 14) * 1.6;
  const rabo = Math.sin(tempo * 18) * 1.2 - 2.6;
  return (
    `<path d="M${donoX + 3 * sentido} ${donoY - 9}Q${(px + donoX) / 2} ${(py + donoY) / 2 - 1} ${px + 3 * sentido} ${py - 7}" fill="none" stroke="#ff8a8d"/>` +
    `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sentido} 1)">` +
    '<ellipse cx="1" cy=".6" rx="7" ry="2.2" fill="var(--maquete-sombra)"/>' +
    `<path d="M-4 -4l${passo} 4M-2 -4l${-passo} 4M3 -4l${passo} 4M5 -4l${-passo} 4" stroke="#a9683c" stroke-width="1.5" stroke-linecap="round"/>` +
    '<rect x="-5.5" y="-8" width="11.5" height="5" rx="2.5" fill="#c98446"/>' +
    `<path d="M-5 -7l-3.4 ${rabo}" stroke="#c98446" stroke-width="1.7" stroke-linecap="round"/>` +
    '<circle cx="7" cy="-9.2" r="3" fill="#c98446"/>' +
    '<path d="M5 -11.4l-.6 3.4" stroke="#8a5527" stroke-width="1.8" stroke-linecap="round"/>' +
    '<circle cx="9.7" cy="-8.8" r=".9" fill="#2a2320"/></g>'
  );
}

export function desenharNadador(tempo: number): string {
  const volta = (tempo % DURACAO_DAS_DUAS_PISCINAS) / DURACAO_DAS_DUAS_PISCINAS;
  const indo = volta < 0.5;
  const sentido = indo ? 1 : -1;
  const [px, py] = projetar(2 + 6.4 * (indo ? volta : 1 - volta), 17.95);
  const braco = Math.sin(tempo * BRACADAS_POR_SEGUNDO);
  return (
    `<ellipse cx="${px}" cy="${py}" rx="${9 + braco}" ry="4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.1"/>` +
    `<path d="M${px - 2 * sentido} ${py - 1}q${4 * sentido} ${-6 - 3 * braco} ${8 * sentido} -1" fill="none" stroke="#e8b591" stroke-width="2.2" stroke-linecap="round"/>` +
    `<circle cx="${px}" cy="${py - 3}" r="3.2" fill="#e8b591"/>` +
    `<path d="M${px - 3.4} ${py - 3}a3.4 3.4 0 0 1 6.8 0z" fill="#e5484d"/>`
  );
}
