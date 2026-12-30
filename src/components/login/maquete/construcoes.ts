import { formatarUnidade } from '@/utils/formatarUnidade';
import {
  PAREDE,
  UNIDADE,
  caixa,
  chao,
  face,
  linha,
  paredeDireita,
  paredeEsquerda,
  poligono,
  projetar,
  traco,
} from './geometria';
import type { Peca } from './geometria';

const ALTURA_DO_ANDAR = 0.97;
const ALTURA_DO_TERREO = 0.95;
const LADO_DA_TORRE = 4;
const LADO_DA_CASA = 2.05;
const PLATIBANDA = 0.2;
const EMENDA_DOS_ANDARES = 0.02;
const SOMBRA_NO_PE_DA_TORRE = 0.2;

export type Cobertura = 'solar' | 'jardim' | 'antena';
export type Telhado = 'azul' | 'marinho';

export interface Torre {
  bloco: string;
  x: number;
  y: number;
  andares: number;
  cobertura: Cobertura;
}

export interface Casa {
  x: number;
  y: number;
  telhado: Telhado;
  portaNaEsquerda?: boolean;
}

function criarSorteio(semente: number): () => number {
  let atual = semente;
  return () => {
    atual = (atual * 16807) % 2147483647;
    return atual / 2147483647;
  };
}

const sortear = criarSorteio(11);

function janela(unidade?: string): string {
  const acesa = sortear() < 0.36 ? ' acesa' : '';
  return `class="janela${acesa}"${unidade ? ` data-unidade="${unidade}"` : ''}`;
}

export function alturaDaTorre(andares: number): number {
  return ALTURA_DO_TERREO + andares * ALTURA_DO_ANDAR;
}

function arbusto(x: number, y: number, z: number, raio: number, cor = 'copa'): string {
  const [cx, cy] = projetar(x, y, z);
  const r = raio * UNIDADE;
  return (
    `<circle cx="${cx}" cy="${cy - r * 0.8}" r="${r}" fill="var(--maquete-${cor})"/>` +
    `<circle cx="${cx - r * 0.28}" cy="${cy - r * 1.1}" r="${r * 0.5}" fill="#fff" opacity=".16"/>`
  );
}

function terreoDaTorre(x: number, y: number): string {
  const frente = y + LADO_DA_TORRE;
  const lateral = x + LADO_DA_TORRE;
  return (
    caixa(x + 0.28, y + 0.28, 0, 3.44, 3.44, ALTURA_DO_TERREO, ['parede-esquerda', 'terreo-esquerda', 'terreo-direita']) +
    paredeEsquerda(x + 1.1, frente - 0.28, 0.06, 1.8, 0.72, 'luz') +
    [1.7, 2.3]
      .map((passo) =>
        traco(
          linha([
            [x + passo, frente - 0.28, 0.06],
            [x + passo, frente - 0.28, 0.78],
          ]),
          'terreo-esquerda',
          1.6,
        ),
      )
      .join('') +
    paredeDireita(lateral - 0.28, y + 0.8, 0.2, 2.3, 0.5, 'janela') +
    caixa(lateral - 0.24, frente - 0.24, 0, 0.2, 0.2, ALTURA_DO_TERREO) +
    caixa(x + 0.04, frente - 0.24, 0, 0.2, 0.2, ALTURA_DO_TERREO)
  );
}

function andarDaTorre(x: number, y: number, z: number, unidade: (numero: number) => string): string {
  const frente = y + LADO_DA_TORRE;
  const lateral = x + LADO_DA_TORRE;
  return (
    paredeEsquerda(x, frente, z - 0.03, LADO_DA_TORRE, 0.07, 'laje') +
    paredeDireita(lateral, y, z - 0.03, 1.72, 0.07, 'laje') +
    paredeDireita(lateral, y + 2.28, z - 0.03, 1.72, 0.07, 'laje') +
    paredeEsquerda(x + 0.32, frente, z + 0.24, 0.82, 0.56, 'janela', janela(unidade(1))) +
    paredeDireita(lateral, y + 2.62, z + 0.24, 1.02, 0.56, 'janela', janela(unidade(3))) +
    paredeDireita(lateral, y + 0.36, z + 0.24, 1.02, 0.56, 'janela', janela(unidade(4))) +
    paredeDireita(lateral, y + 1.84, z + 0.16, 0.32, 0.66, 'escada') +
    paredeEsquerda(x + 1.56, frente, z + 0.07, 2.02, 0.76, 'janela', janela(unidade(2))) +
    traco(
      linha([
        [x + 2.57, frente, z + 0.07],
        [x + 2.57, frente, z + 0.83],
      ]),
      'parede-esquerda',
      1.5,
    ) +
    caixa(x + 1.44, frente, z - 0.03, 2.26, 0.42, 0.09, ['cobertura', 'laje', 'parede-direita']) +
    paredeEsquerda(x + 1.44, frente + 0.42, z + 0.06, 2.26, 0.3, 'guarda-corpo') +
    paredeDireita(x + 3.7, frente, z + 0.06, 0.42, 0.3, 'guarda-corpo') +
    paredeEsquerda(x + 1.44, frente + 0.42, z + 0.35, 2.26, 0.04, 'cobertura') +
    paredeDireita(x + 3.7, frente, z + 0.35, 0.42, 0.04, 'cobertura')
  );
}

function coberturaSolar(x: number, y: number, z: number): string {
  const placas = [0, 1, 2].flatMap((coluna) =>
    [0, 1].map((fileira) => {
      const px = x + 0.55 + coluna * 0.95;
      const py = y + 2.1 + fileira * 0.8;
      return (
        face(
          [
            [px, py, z + 0.32],
            [px + 0.8, py, z + 0.32],
            [px + 0.8, py + 0.6, z + 0.08],
            [px, py + 0.6, z + 0.08],
          ],
          'placa-solar',
        ) +
        traco(
          linha([
            [px + 0.4, py, z + 0.32],
            [px + 0.4, py + 0.6, z + 0.08],
          ]) +
            linha([
              [px, py + 0.3, z + 0.2],
              [px + 0.8, py + 0.3, z + 0.2],
            ]),
          '#ffffff55',
          0.9,
        )
      );
    }),
  );
  return placas.join('') + caixa(x + 0.7, y + 0.6, z, 1.7, 1.1, 0.75);
}

function coberturaComJardim(x: number, y: number, z: number): string {
  return (
    caixa(x + 0.6, y + 0.6, z, 1.3, 1.1, 0.7) +
    chao(x + 2.1, y + 0.6, 1.2, 2.7, 'deque', z) +
    arbusto(x + 0.75, y + 2.5, z, 0.24) +
    arbusto(x + 1.4, y + 3.1, z, 0.28, 'copa-clara') +
    arbusto(x + 0.7, y + 3.3, z, 0.2) +
    caixa(x + 2.35, y + 1.6, z, 0.7, 0.35, 0.16) +
    arbusto(x + 3.45, y + 0.9, z, 0.22) +
    arbusto(x + 3.45, y + 3.2, z, 0.24, 'copa-clara')
  );
}

function coberturaComAntena(x: number, y: number, z: number): string {
  const [ax, ay] = projetar(x + 2.3, y + 1.2, z + 0.95);
  return (
    caixa(x + 0.6, y + 0.6, z, 2, 1.7, 0.95) +
    caixa(x + 0.95, y + 0.9, z + 0.95, 1.1, 0.9, 0.3) +
    caixa(x + 2.9, y + 2.6, z, 0.6, 0.6, 0.36) +
    caixa(x + 1.9, y + 2.9, z, 0.6, 0.5, 0.36) +
    traco(`M${ax} ${ay}v-32M${ax - 6} ${ay - 25}h12M${ax - 4} ${ay - 19}h8`, 'poste', 1.8, 'stroke-linecap="round"') +
    `<circle class="aviso" cx="${ax}" cy="${ay - 33}" r="2.4" fill="#ff6b6b"/>`
  );
}

const DESENHO_DA_COBERTURA: Record<Cobertura, (x: number, y: number, z: number) => string> = {
  solar: coberturaSolar,
  jardim: coberturaComJardim,
  antena: coberturaComAntena,
};

export function torre({ bloco, x, y, andares, cobertura }: Torre): Peca {
  const lado = LADO_DA_TORRE;
  const altura = alturaDaTorre(andares);
  const frente = y + lado;
  const lateral = x + lado;
  const topo = altura + PLATIBANDA;
  const miolo = lado - 2 * PLATIBANDA;
  const mx = x + PLATIBANDA;
  const my = y + PLATIBANDA;
  const numeracao = bloco === 'B' ? [3, 4, 1, 2] : [1, 2, 3, 4];

  const ordemDaTorre = 'ABC'.indexOf(bloco);
  const nivel = (numero: number, conteudo: string) =>
    `<g class="andar" style="--torre:${ordemDaTorre};--andar:${numero}">${conteudo}</g>`;

  const pavimentos = Array.from({ length: andares }, (_, indice) => {
    const z = ALTURA_DO_TERREO + indice * ALTURA_DO_ANDAR;
    const ultimo = indice === andares - 1;
    const pe = ALTURA_DO_ANDAR + (ultimo ? PLATIBANDA : EMENDA_DOS_ANDARES);
    const sombra = `fill-opacity="${(SOMBRA_NO_PE_DA_TORRE * (1 - (indice + 0.5) / andares)).toFixed(3)}"`;
    return nivel(
      indice + 1,
      paredeEsquerda(x, frente, z, lado, pe, 'parede-esquerda') +
        paredeDireita(lateral, y, z, lado, pe, 'parede-direita') +
        paredeEsquerda(x, frente, z, lado, pe, 'sombreado', sombra) +
        paredeDireita(lateral, y, z, lado, pe, 'sombreado', sombra) +
        paredeDireita(lateral, y + 1.72, z, 0.56, pe, 'faixa-da-torre') +
        andarDaTorre(x, y, z, (numero) =>
          formatarUnidade({ bloco, apartamento: `${indice + 1}0${numeracao[numero - 1]}` }),
        ) +
        chao(x, y, lado, lado, 'piso-da-cobertura', z + pe),
    );
  });

  const telhado =
    chao(mx, my, miolo, miolo, cobertura === 'jardim' ? 'grama-escura' : 'piso-da-cobertura', altura) +
    paredeEsquerda(mx, my, altura, miolo, PLATIBANDA, 'parede-esquerda') +
    paredeDireita(mx, my, altura, miolo, PLATIBANDA, 'parede-direita') +
    DESENHO_DA_COBERTURA[cobertura](x, y, altura) +
    `<path fill-rule="evenodd" fill="var(--maquete-cobertura)" d="${poligono([
      [x, y, topo],
      [lateral, y, topo],
      [lateral, frente, topo],
      [x, frente, topo],
    ])}${poligono([
      [mx, my, topo],
      [mx + miolo, my, topo],
      [mx + miolo, my + miolo, topo],
      [mx, my + miolo, topo],
    ])}"/>`;
  const marquise = caixa(x + 1, frente - 0.28, 0.8, 2, 0.85, 0.09, ['telhado-azul', 'beiral', 'telhado-azul-claro']);
  const desenho =
    nivel(0, terreoDaTorre(x, y)) + pavimentos.join('') + nivel(andares + 1, telhado) + nivel(1, marquise);

  return { x0: x, x1: lateral, y0: y, y1: frente + 0.45, desenho, tipo: 'torre' };
}

export function casa({ x, y, telhado, portaNaEsquerda = false }: Casa): Peca {
  const lado = LADO_DA_CASA;
  const parede = 1.02;
  const beiral = 0.13;
  const cumeeira = 1.86;
  const lateral = x + lado;
  const frente = y + lado;
  const meio = y + lado / 2;
  const porta = x + (portaNaEsquerda ? 0.35 : 1.25);
  const janelaDaFrente = x + (portaNaEsquerda ? 1.05 : 0.28);

  const telhas = [0.3, 0.58].map((parte) => {
    const ty = frente + beiral - parte * (lado / 2 + beiral);
    const tz = parede - 0.08 + parte * (cumeeira + 0.15 - parede);
    return traco(
      linha([
        [x - beiral, ty, tz],
        [lateral + beiral, ty, tz],
      ]),
      '#ffffff30',
      1,
    );
  });

  const desenho =
    caixa(x, y, 0, lado, lado, parede) +
    paredeEsquerda(x, frente, 0, lado, parede, 'url(#maquete-sombreado)') +
    face(
      [
        [lateral, y, parede],
        [lateral, frente, parede],
        [lateral, meio, cumeeira],
      ],
      'parede-direita',
    ) +
    face(
      [
        [x - beiral, y - beiral, parede - 0.08],
        [lateral + beiral, y - beiral, parede - 0.08],
        [lateral + beiral, meio, cumeeira + 0.07],
        [x - beiral, meio, cumeeira + 0.07],
      ],
      `telhado-${telhado}-claro`,
    ) +
    caixa(x + 0.35, y + 0.42, 1.4, 0.26, 0.26, 0.62) +
    face(
      [
        [x - beiral, frente + beiral, parede - 0.08],
        [lateral + beiral, frente + beiral, parede - 0.08],
        [lateral + beiral, meio, cumeeira + 0.07],
        [x - beiral, meio, cumeeira + 0.07],
      ],
      `telhado-${telhado}`,
    ) +
    telhas.join('') +
    paredeDireita(lateral, frente - 0.78, 0.36, 0.5, 0.46, 'janela', janela()) +
    paredeDireita(lateral, y + 0.3, 0.36, 0.5, 0.46, 'janela', janela()) +
    paredeDireita(lateral, y + 0.86, 1.14, 0.33, 0.3, 'janela', janela()) +
    paredeEsquerda(janelaDaFrente, frente, 0.36, 0.7, 0.44, 'janela', janela()) +
    paredeEsquerda(porta, frente, 0, 0.44, 0.76, 'porta') +
    caixa(porta - 0.1, frente, 0.8, 0.64, 0.24, 0.06, ['cobertura', 'laje', 'parede-direita']);

  return { x0: x, x1: lateral, y0: y, y1: frente + 0.24, desenho };
}

export function portaria(x: number, y: number): Peca {
  const lado = 1.95;
  const altura = 1.5;
  const [px, py] = projetar(x + 0.95, y + lado, 0.5);
  const porteiro =
    `<path d="M${px - 6} ${py + 1}v-8q0 -6 6 -6t6 6v11.5z" fill="#1c2f86"/>` +
    `<circle cx="${px}" cy="${py - 16}" r="4.3" fill="#c98d68"/>` +
    `<path d="M${px - 4.6} ${py - 16.5}a4.6 4.6 0 0 1 9.2 0z" fill="#16215a"/>`;
  const desenho =
    caixa(x, y, 0, lado, lado, altura) +
    paredeEsquerda(x + 0.12, y + lado, 0.52, lado - 0.24, 0.84, 'luz') +
    paredeDireita(x + lado, y + 0.12, 0.52, lado - 0.24, 0.84, 'luz-clara') +
    porteiro +
    traco(
      linha([
        [x + lado, y + 1, 0.52],
        [x + lado, y + 1, 1.36],
      ]),
      'parede-direita',
      2,
    ) +
    caixa(x - 0.28, y - 0.28, altura, lado + 0.56, lado + 0.62, 0.2, ['telhado-azul', 'beiral', 'telhado-azul-claro']) +
    chao(x, y, lado, lado, 'telhado-azul-claro', altura + 0.2);
  return { x0: x, x1: x + lado, y0: y, y1: y + lado, desenho };
}

export function arvore(x: number, y: number, raio: number, especie: 'copa' | 'pinheiro' = 'copa'): Peca {
  const [cx, cy] = projetar(x, y);
  const r = raio * UNIDADE;
  const folhagem =
    especie === 'pinheiro'
      ? `<path d="M${cx} ${cy - r * 3.5}L${cx + r * 0.82} ${cy - r * 0.95}Q${cx} ${cy - r * 0.45} ${cx - r * 0.82} ${cy - r * 0.95}z" fill="var(--maquete-pinheiro)"/>` +
        `<path d="M${cx} ${cy - r * 3.5}L${cx + r * 0.82} ${cy - r * 0.95}Q${cx + r * 0.45} ${cy - r * 0.68} ${cx + r * 0.12} ${cy - r * 0.7}z" fill="var(--maquete-pinheiro-sombra)"/>`
      : `<circle cx="${cx}" cy="${cy - r * 1.75}" r="${r}" fill="var(--maquete-copa-sombra)"/>` +
        `<circle cx="${cx - r * 0.16}" cy="${cy - r * 1.87}" r="${r * 0.84}" fill="var(--maquete-copa)"/>` +
        `<circle cx="${cx - r * 0.34}" cy="${cy - r * 2.1}" r="${r * 0.42}" fill="var(--maquete-copa-clara)"/>`;
  const desenho =
    `<ellipse cx="${cx + r * 0.55}" cy="${cy + r * 0.12}" rx="${r * 1.05}" ry="${r * 0.46}" fill="var(--maquete-sombra)"/>` +
    traco(`M${cx} ${cy}V${cy - r * 1.2}`, 'tronco', 3.6) +
    folhagem;
  return { x0: x - 0.12, x1: x + 0.12, y0: y - 0.12, y1: y + 0.12, desenho, tipo: 'arvore' };
}

export function cercaViva(x: number, y: number, comprimento: number): Peca {
  return {
    x0: x,
    x1: x + comprimento,
    y0: y,
    y1: y + 0.2,
    desenho: caixa(x, y, 0, comprimento, 0.2, 0.26, ['copa-clara', 'copa-sombra', 'copa']),
  };
}

export function poste(x: number, y: number): Peca {
  const [cx, cy] = projetar(x, y);
  const desenho =
    `<ellipse class="noturno" cx="${cx}" cy="${cy}" rx="38" ry="19" fill="url(#maquete-clarao)"/>` +
    `<circle class="noturno" cx="${cx}" cy="${cy - 42}" r="22" fill="url(#maquete-clarao)"/>` +
    traco(`M${cx} ${cy}V${cy - 40}`, 'poste', 2.2, 'stroke-linecap="round"') +
    `<circle cx="${cx}" cy="${cy - 42}" r="3.8" fill="var(--maquete-luz)"/>`;
  return { x0: x, x1: x + 0.05, y0: y, y1: y + 0.05, desenho };
}

export function guardaSol(x: number, y: number, cor: string): Peca {
  const [cx, cy] = projetar(x, y);
  const desenho =
    `<ellipse cx="${cx + 6}" cy="${cy + 2}" rx="15" ry="7" fill="var(--maquete-sombra)"/>` +
    traco(`M${cx} ${cy}v-22`, 'poste', 1.7) +
    `<path d="M${cx - 16} ${cy - 19}q3 -13 16 -13t16 13q-16 6 -32 0z" fill="${cor}"/>` +
    `<path d="M${cx - 5.5} ${cy - 16.8}q0 -11 5.5 -15.2q6 4 5.5 15.2q-5.5 .8 -11 0z" fill="#fff"/>`;
  return { x0: x, x1: x + 0.1, y0: y, y1: y + 0.1, desenho };
}

export function espreguicadeira(x: number, y: number): Peca {
  return { x0: x, x1: x + 0.34, y0: y, y1: y + 0.5, desenho: caixa(x, y, 0.08, 0.32, 0.5, 0.06, PAREDE) };
}

export function muro(y: number, comprimento: number): Peca {
  return {
    x0: 19.1,
    x1: 19.3,
    y0: y,
    y1: y + comprimento,
    desenho: caixa(19.1, y, 0, 0.2, comprimento, 0.62, ['muro', 'muro-esquerda', 'muro-direita']),
  };
}

export function sombraNoChao(x: number, y: number, lado: number, altura: number): string {
  const dx = altura * 0.4;
  const dy = altura * 0.1;
  return face(
    [
      [x + lado, y],
      [x + lado + dx, y + dy],
      [x + lado + dx, y + lado + dy],
      [x + dx, y + lado + dy],
      [x, y + lado],
    ],
    'sombra',
  );
}

export const SOMBRA_DA_CASA = { lado: LADO_DA_CASA, altura: 1.6 };
export const SOMBRA_DA_PORTARIA = { lado: 1.95, altura: 1.5 };
export const LADO_DA_SOMBRA_DA_TORRE = LADO_DA_TORRE;
