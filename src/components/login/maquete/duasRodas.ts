import { criarCorpo } from './corpo';
import type { Pose } from './corpo';
import { face, linha, projetar } from './geometria';
import type { Ponto } from './geometria';

const PONTAS_DA_RODA = 16;
const PELE = '#e8b591';
const CALCA = '#2a3563';
const PNEU = '#1b2034';

export interface CoresDoEntregador {
  moto: string;
  jaqueta: string;
  capacete: string;
  carga: string;
  levaNasCostas: boolean;
}

function criarTraco(pose: Pose) {
  const corpo = criarCorpo(pose);
  const lados = Math.cos(pose.angulo) >= Math.sin(pose.angulo) ? ([-1, 1] as const) : ([1, -1] as const);

  const risco = (pontos: Ponto[], cor: string, espessura: number) =>
    `<path d="${linha(pontos)}" fill="none" stroke="${cor}" stroke-width="${espessura}" stroke-linecap="round" stroke-linejoin="round"/>`;

  const bola = (ponto: Ponto, raio: number, cor: string) => {
    const [cx, cy] = projetar(...ponto);
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${raio}" fill="${cor}"/>`;
  };

  const roda = (frente: number, raio: number, espessura: number, miolo: string) => {
    const aro = Array.from({ length: PONTAS_DA_RODA }, (_, indice) => {
      const volta = (indice / PONTAS_DA_RODA) * 2 * Math.PI;
      return corpo.ponto(frente + raio * Math.cos(volta), 0, raio + 0.02 + raio * Math.sin(volta));
    });
    return (
      face(aro, miolo, `stroke="${PNEU}" stroke-width="${espessura}" stroke-linejoin="round"`) +
      bola(corpo.ponto(frente, 0, raio + 0.02), 1.5, '#dfe5f7')
    );
  };

  const sombra = (metade: number) =>
    face(
      [
        corpo.ponto(-metade, -0.16),
        corpo.ponto(metade, -0.16),
        corpo.ponto(metade + 0.08, 0.24),
        corpo.ponto(-metade, 0.24),
      ],
      'sombra-do-carro',
    );

  const deFrente = Math.cos(pose.angulo) + Math.sin(pose.angulo) > 0;

  return { ...corpo, lados, deFrente, risco, bola, roda, sombra };
}

type Traco = ReturnType<typeof criarTraco>;

function cabeca({ ponto, bola, deFrente }: Traco, frente: number, altura: number, capacete: string): string {
  const casco = bola(ponto(frente, 0, altura - 0.1), 3.6, PELE) + bola(ponto(frente, 0, altura), 5.6, capacete);
  if (!deFrente) return casco;
  return (
    casco +
    bola(ponto(frente + 0.13, 0, altura - 0.05), 3, '#16215a') +
    bola(ponto(frente + 0.12, 0, altura + 0.02), 1, '#9fb4ff')
  );
}

function mochila({ paredes, plano, ponto, risco }: Traco, cor: string): string {
  const medidas = { tras: -0.68, frente: -0.27, lateral: 0.27, base: 0.62, topo: 1.16, cor };
  return (
    paredes(medidas, ({ ehPonta, distancia }) =>
      ehPonta
        ? ''
        : risco([ponto(-0.6, distancia, 0.98), ponto(-0.35, distancia, 0.98)], '#fff', 2) +
          risco([ponto(-0.6, distancia, 0.86), ponto(-0.46, distancia, 0.86)], '#fff', 2),
    ) + plano(medidas.tras, medidas.frente, medidas.lateral, medidas.topo, cor)
  );
}

function bau({ paredes, plano, ponto, risco }: Traco, cor: string): string {
  const medidas = { tras: -0.8, frente: -0.34, lateral: 0.25, base: 0.6, topo: 1.02, cor };
  return (
    paredes(medidas, ({ ehPonta, distancia }) =>
      ehPonta ? '' : risco([ponto(-0.8, distancia, 0.9), ponto(-0.34, distancia, 0.9)], '#fff', 1.6),
    ) + plano(medidas.tras, medidas.frente, medidas.lateral, medidas.topo, cor)
  );
}

function piloto(traco: Traco, { jaqueta, capacete, carga, levaNasCostas }: CoresDoEntregador): string {
  const { ponto, bloco, lados, risco, bola } = traco;
  const perna = (lado: number) =>
    risco([ponto(-0.14, lado * 0.13, 0.62), ponto(0.18, lado * 0.2, 0.56), ponto(0.08, lado * 0.2, 0.2)], CALCA, 4.4) +
    risco([ponto(0.08, lado * 0.2, 0.18), ponto(0.18, lado * 0.2, 0.18)], '#10162f', 4);
  const braco = (lado: number) =>
    risco([ponto(-0.08, lado * 0.18, 1.02), ponto(0.14, lado * 0.27, 0.84), ponto(0.36, lado * 0.22, 0.84)], jaqueta, 4) +
    bola(ponto(0.37, lado * 0.22, 0.84), 2.1, '#10162f');
  const [longe, perto] = lados;
  return (
    perna(longe) +
    braco(longe) +
    (levaNasCostas ? mochila(traco, carga) : '') +
    bloco({ tras: -0.26, frente: 0.02, lateral: 0.17, base: 0.58, topo: 1.08, cor: jaqueta }) +
    perna(perto) +
    cabeca(traco, -0.02, 1.32, capacete) +
    braco(perto)
  );
}

export function desenharMoto(cores: CoresDoEntregador, pose: Pose, comPiloto: boolean): string {
  const traco = criarTraco(pose);
  const { ponto, bloco, risco, bola, roda, sombra } = traco;
  const farol = comPiloto
    ? `<g class="noturno" clip-path="url(#maquete-terreno)">${face(
        [ponto(0.62, -0.1), ponto(2.1, -0.5), ponto(2.1, 0.5), ponto(0.62, 0.1)],
        '#ffe9a8',
        'fill-opacity=".24"',
      )}</g>`
    : '';
  return (
    sombra(0.76) +
    farol +
    roda(-0.46, 0.21, 3.4, '#59658f') +
    (comPiloto ? '' : risco([ponto(-0.1, 0.05, 0.3), ponto(-0.16, 0.3, 0.02)], '#59658f', 2)) +
    bloco({ tras: -0.56, frente: 0.26, lateral: 0.09, base: 0.24, topo: 0.44, cor: '#3b4670' }) +
    bloco({ tras: -0.6, frente: -0.02, lateral: 0.13, base: 0.44, topo: 0.58, cor: '#1c2547' }) +
    (cores.levaNasCostas ? '' : bau(traco, cores.carga)) +
    roda(0.52, 0.21, 3.4, '#59658f') +
    bloco({ tras: -0.02, frente: 0.36, lateral: 0.14, base: 0.4, topo: 0.68, cor: cores.moto }) +
    risco([ponto(0.52, 0, 0.24), ponto(0.38, 0, 0.78)], '#8b97c2', 2.6) +
    risco([ponto(0.4, -0.12, 0.44), ponto(0.62, -0.1, 0.44)], cores.moto, 3) +
    risco([ponto(0.36, -0.24, 0.84), ponto(0.36, 0.24, 0.84)], '#10162f', 2.4) +
    (comPiloto ? piloto(traco, cores) : '') +
    bola(ponto(0.46, 0, 0.68), 2.9, '#fff1bf')
  );
}

export function desenharCiclista(pose: Pose, tempo: number): string {
  const traco = criarTraco(pose);
  const { ponto, bloco, lados, risco, roda, sombra } = traco;
  const [longe, perto] = lados;
  const quadro = '#f7c04a';
  const camisa = '#2f8f7c';
  const perna = (lado: number) => {
    const giro = tempo * 7 + (lado > 0 ? 0 : Math.PI);
    const pe = [0.02 + 0.11 * Math.cos(giro), 0.26 + 0.11 * Math.sin(giro)] as const;
    return risco(
      [ponto(-0.16, lado * 0.08, 0.72), ponto(0.12, lado * 0.1, 0.5 + (pe[1] - 0.26) * 0.6), ponto(pe[0], lado * 0.1, pe[1])],
      CALCA,
      3.6,
    );
  };
  const braco = (lado: number) =>
    risco([ponto(0.02, lado * 0.14, 1.08), ponto(0.36, lado * 0.17, 0.82)], camisa, 3.2);
  return (
    sombra(0.62) +
    roda(-0.38, 0.24, 1.7, 'none') +
    roda(0.42, 0.24, 1.7, 'none') +
    perna(longe) +
    risco([ponto(-0.38, 0, 0.26), ponto(0, 0, 0.28), ponto(0.32, 0, 0.62), ponto(-0.16, 0, 0.62), ponto(-0.38, 0, 0.26)], quadro, 2.2) +
    risco([ponto(-0.16, 0, 0.62), ponto(0, 0, 0.28)], quadro, 2.2) +
    risco([ponto(0.42, 0, 0.26), ponto(0.32, 0, 0.78)], quadro, 2.2) +
    risco([ponto(0.36, -0.18, 0.8), ponto(0.36, 0.18, 0.8)], '#10162f', 2) +
    braco(longe) +
    bloco({ tras: -0.24, frente: 0.04, lateral: 0.14, base: 0.7, topo: 1.12, cor: camisa }) +
    perna(perto) +
    cabeca(traco, 0.02, 1.34, '#ffffff') +
    braco(perto)
  );
}

export interface EntregadorAPe {
  x: number;
  y: number;
  voltado: 1 | -1;
  andando: boolean;
  comPacote: boolean;
}

export function desenharEntregadorAPe(
  { jaqueta, capacete, carga, levaNasCostas }: CoresDoEntregador,
  { x, y, voltado, andando, comPacote }: EntregadorAPe,
  tempo: number,
): string {
  const [px, py] = projetar(x, y);
  const passada = andando ? Math.sin(tempo * 11) * 4.4 : 0;
  const salto = Math.abs(passada) * 0.22;
  const pacote = levaNasCostas
    ? '<path d="M5.5 -18.5h9l1 10.5h-11z" fill="#e9c48d"/><path d="M5.5 -18.5h9l-.6 2.6h-8z" fill="#c99b5a"/><path d="M8 -18.8q2 -4 4 0" fill="none" stroke="#c99b5a" stroke-width="1.3"/>'
    : '<path d="M4 -18.5h12v10h-12z" fill="#d9a564"/><path d="M4 -18.5l2 -2.6h12l-2 2.6z" fill="#edc487"/><path d="M16 -18.5l2 -2.6v10l-2 2.6z" fill="#b9834a"/><path d="M8.6 -18.5h2.6v10h-2.6z" fill="#f7e3bd"/>';
  return (
    `<g transform="translate(${px.toFixed(1)} ${(py - salto).toFixed(1)}) scale(${voltado} 1)">` +
    `<ellipse cx="1" cy="${(1 + salto).toFixed(1)}" rx="8.5" ry="3.6" fill="var(--maquete-sombra)"/>` +
    `<path d="M-1.8 -9.5L${(-1.8 - passada).toFixed(1)} -.6M1.8 -9.5L${(1.8 + passada).toFixed(1)} -.6" stroke="${CALCA}" stroke-width="3.6" stroke-linecap="round"/>` +
    (levaNasCostas
      ? `<path d="M-15 -26.5h10v15h-10z" fill="${carga}"/><path d="M-15 -26.5l2 -2.6h10l-2 2.6z" fill="${carga}"/><path d="M-15 -26.5l2 -2.6h10l-2 2.6z" fill="#fff" fill-opacity=".25"/><path d="M-12.6 -21.5h5M-12.6 -18h3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`
      : '') +
    `<rect x="-5.2" y="-24" width="10.4" height="15.5" rx="4.4" fill="${jaqueta}"/>` +
    '<path d="M-5.2 -15.4h10.4" stroke="#fff" stroke-opacity=".7" stroke-width="1.7"/>' +
    (comPacote ? pacote : '') +
    `<path d="M.5 -20.5L${comPacote ? '7 -13.4' : `${(3 - passada * 0.7).toFixed(1)} -11.5`}" stroke="${jaqueta}" stroke-width="3.5" stroke-linecap="round"/>` +
    `<circle cx=".6" cy="-28.3" r="5" fill="${PELE}"/>` +
    `<path d="M-5.4 -27.4a5.9 5.9 0 0 1 11.8 -1.6l-3.6 .7q-1.4 3 -4.2 4.4a5.9 5.9 0 0 1 -4 -3.5z" fill="${capacete}"/></g>`
  );
}

export function desenharPacoteNoBalcao(comida: boolean): string {
  const { bloco } = criarCorpo({ x: 17.35, y: 10.38, angulo: 0 });
  return bloco({
    tras: -0.15,
    frente: 0.15,
    lateral: 0.1,
    base: 0.52,
    topo: comida ? 0.86 : 0.74,
    cor: comida ? '#e9c48d' : '#d9a564',
  });
}
