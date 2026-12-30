import { projetar } from './geometria';

const BRACADAS_POR_SEGUNDO = 5;
const DURACAO_DAS_DUAS_PISCINAS = 16;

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
