import {
  LADO_DA_SOMBRA_DA_TORRE,
  SOMBRA_DA_CASA,
  SOMBRA_DA_PORTARIA,
  alturaDaTorre,
  arvore,
  casa,
  cercaViva,
  espreguicadeira,
  guardaSol,
  muro,
  portaria,
  poste,
  sombraNoChao,
  torre,
} from './construcoes';
import type { Casa, Torre } from './construcoes';
import { caixa, chao, face, linha, ordenarPorProfundidade, poligono, traco } from './geometria';
import type { Peca, Ponto } from './geometria';

export const AREA_VISIVEL = '-560 -330 1220 1050';

const TORRES: Torre[] = [
  { bloco: 'A', x: 1.6, y: 1.4, andares: 9, cobertura: 'solar' },
  { bloco: 'B', x: 7.2, y: 1.4, andares: 7, cobertura: 'jardim' },
  { bloco: 'C', x: 12.8, y: 1.4, andares: 8, cobertura: 'antena' },
];

const CASAS_DO_FUNDO: Casa[] = [
  { x: 0.7, y: 8.05, telhado: 'azul' },
  { x: 4.35, y: 8.05, telhado: 'marinho', portaNaEsquerda: true },
  { x: 6.6, y: 8.05, telhado: 'azul' },
  { x: 10, y: 8.05, telhado: 'azul', portaNaEsquerda: true },
  { x: 12.25, y: 8.05, telhado: 'marinho' },
];

const CASAS_DA_FRENTE: Casa[] = [
  { x: 0.8, y: 13.75, telhado: 'marinho' },
  { x: 3.4, y: 13.75, telhado: 'azul', portaNaEsquerda: true },
  { x: 6, y: 13.75, telhado: 'azul' },
  { x: 8.6, y: 13.75, telhado: 'marinho', portaNaEsquerda: true },
  { x: 11.2, y: 13.75, telhado: 'azul' },
];

const PORTARIA = { x: 16.75, y: 8.35 };

function repetir(quantidade: number, desenhar: (indice: number) => string): string {
  return Array.from({ length: quantidade }, (_, indice) => desenhar(indice)).join('');
}

function vagaDaEntrega(): string {
  const contorno: Ponto[] = [
    [20.42, 6.7],
    [19.62, 7.6],
    [19.62, 10],
    [20.42, 10.9],
  ];
  return face(contorno, 'rua') + traco(linha(contorno), '#f7c04a', 1.8);
}

function ruas(): string {
  return (
    chao(19.35, 0, 1.05, 20, 'calcada') +
    chao(20.4, 0, 3.1, 20, 'rua') +
    chao(23.5, 0, 0.5, 20, 'ciclovia') +
    repetir(10, (i) => chao(23.735, 0.6 + i * 2, 0.04, 0.9, 'faixa')) +
    vagaDaEntrega() +
    chao(0, 10.42, 20.4, 0.53, 'calcada') +
    chao(0, 13.05, 20.4, 0.53, 'calcada') +
    chao(0, 10.95, 20.6, 2.1, 'rua') +
    repetir(12, (i) => chao(0.5 + i * 1.5, 11.96, 0.75, 0.08, 'faixa')) +
    repetir(14, (i) => (i < 7 || i > 8 ? chao(21.93, 0.4 + i * 1.45, 0.08, 0.75, 'faixa') : '')) +
    repetir(5, (i) => chao(19.5, 11.1 + i * 0.4, 0.75, 0.2, 'faixa')) +
    TORRES.map(({ x }) => chao(x + 1.5, 5.4, 1, 5.1, 'calcada')).join('') +
    chao(1.6, 6.75, 15.2, 0.72, 'calcada')
  );
}

function piscina(): string {
  const ondas = [
    [2.2, 17.55, 0.9],
    [3.7, 17.75, 0.7],
    [2.7, 18.15, 0.9],
    [4.3, 18.3, 0.7],
  ] as const;
  return (
    chao(0.9, 16.2, 6.3, 3.3, 'deque') +
    chao(1.5, 16.9, 4.4, 2, 'borda-da-piscina') +
    chao(1.62, 17.02, 4.16, 1.76, 'agua') +
    chao(1.62, 17.02, 4.16, 0.26, 'agua-funda') +
    `<g class="ondas">${ondas.map(([x, y, comprimento]) => chao(x, y, comprimento, 0.06, 'espuma')).join('')}</g>`
  );
}

function quadra(): string {
  const linhas =
    poligono([
      [8.6, 16.8],
      [12.7, 16.8],
      [12.7, 18.9],
      [8.6, 18.9],
    ]) +
    linha([
      [9.6, 16.8],
      [9.6, 18.9],
    ]) +
    linha([
      [11.7, 16.8],
      [11.7, 18.9],
    ]) +
    linha([
      [9.6, 17.85],
      [11.7, 17.85],
    ]);
  return chao(8, 16.2, 5.3, 3.3, 'borda-da-quadra') + chao(8.4, 16.6, 4.5, 2.5, 'quadra') + traco(linhas, 'faixa', 1.6);
}

function estacionamento(): string {
  return (
    chao(14.2, 13.05, 4.9, 6.45, 'patio') +
    [14.05, 15.4, 16.75, 18.1, 19.4]
      .map((y) => chao(14.35, y, 1.75, 0.06, 'faixa') + chao(17.35, y, 1.75, 0.06, 'faixa'))
      .join('')
  );
}

function terreno(): string {
  return (
    caixa(-0.5, -0.5, -0.95, 25, 21, 0.62, ['base', 'base-esquerda', 'base-direita']) +
    caixa(0, 0, -0.33, 24, 20, 0.33, ['grama', 'borda-esquerda', 'borda-direita']) +
    repetir(5, (i) => chao(i * 3.86, 0, 1.93, 20, 'grama-escura')) +
    ruas() +
    piscina() +
    quadra() +
    estacionamento()
  );
}

function sombras(): string {
  return (
    TORRES.map(({ x, y, andares }) => sombraNoChao(x, y, LADO_DA_SOMBRA_DA_TORRE, alturaDaTorre(andares))).join('') +
    [...CASAS_DO_FUNDO, ...CASAS_DA_FRENTE]
      .map(({ x, y }) => sombraNoChao(x, y, SOMBRA_DA_CASA.lado, SOMBRA_DA_CASA.altura))
      .join('') +
    sombraNoChao(PORTARIA.x, PORTARIA.y, SOMBRA_DA_PORTARIA.lado, SOMBRA_DA_PORTARIA.altura)
  );
}

function pecasDoFundo(): Peca[] {
  return [
    ...TORRES.map(torre),
    ...CASAS_DO_FUNDO.map(casa),
    portaria(PORTARIA.x, PORTARIA.y),
    arvore(0.7, 0.8, 0.5, 'pinheiro'),
    arvore(6.35, 0.9, 0.52),
    arvore(6.4, 4.6, 0.44),
    arvore(12, 0.9, 0.5, 'pinheiro'),
    arvore(12.05, 4.5, 0.46),
    arvore(17.6, 1.2, 0.56),
    arvore(18.4, 2.8, 0.46, 'pinheiro'),
    arvore(17.7, 4.7, 0.52),
    arvore(18.5, 6.4, 0.44),
    arvore(0.7, 6.1, 0.46),
    arvore(15.4, 8.6, 0.46, 'pinheiro'),
    arvore(15.6, 9.8, 0.4),
    arvore(3.3, 9.5, 0.34),
    arvore(9.3, 9.6, 0.36),
    cercaViva(0.4, 10.17, 2.7),
    cercaViva(4.4, 10.17, 4.3),
    cercaViva(10, 10.17, 4.4),
    poste(3, 10.7),
    poste(9.2, 10.7),
    poste(14.9, 10.7),
    muro(0, 10.3),
  ];
}

function pecasDaFrente(): Peca[] {
  return [
    ...CASAS_DA_FRENTE.map(casa),
    arvore(0.45, 16.5, 0.42, 'pinheiro'),
    arvore(7.6, 16.4, 0.44),
    arvore(7.6, 19.3, 0.4),
    arvore(13.75, 16.3, 0.46),
    arvore(13.75, 19.1, 0.44, 'pinheiro'),
    arvore(0.45, 19.5, 0.44),
    arvore(13.75, 14.2, 0.4),
    guardaSol(2.1, 16.45, '#f0787b'),
    guardaSol(4.1, 16.45, 'var(--maquete-telhado-azul)'),
    guardaSol(6.35, 17.4, '#f0787b'),
    espreguicadeira(2.75, 16.35),
    espreguicadeira(3.35, 16.35),
    espreguicadeira(4.75, 16.35),
  ];
}

function montar(pecas: Peca[]): string {
  return ordenarPorProfundidade(pecas)
    .map(
      ({ x0, y0, desenho, tipo = 'construcao' }) =>
        `<g class="peca ${tipo}" style="--ordem:${Math.round((x0 + y0) * 1.1)}">${desenho}</g>`,
    )
    .join('');
}

const DEFINICOES = `<defs>
  <clipPath id="maquete-dentro-do-muro"><path d="${poligono([
    [0, 0],
    [19.1, 0],
    [19.1, 20],
    [0, 20],
  ])}"/></clipPath>
  <clipPath id="maquete-terreno"><path d="${poligono([
    [0, 0],
    [24, 0],
    [24, 20],
    [0, 20],
  ])}"/></clipPath>
  <radialGradient id="maquete-clarao"><stop offset="0" stop-color="var(--maquete-luz)" stop-opacity=".6"/><stop offset="1" stop-color="var(--maquete-luz)" stop-opacity="0"/></radialGradient>
  <linearGradient id="maquete-sombreado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--maquete-sombreado)" stop-opacity="0"/><stop offset="1" stop-color="var(--maquete-sombreado)" stop-opacity=".2"/></linearGradient>
  <radialGradient id="maquete-sombra-da-base"><stop offset="0" stop-color="var(--maquete-sombreado)" stop-opacity=".34"/><stop offset="1" stop-color="var(--maquete-sombreado)" stop-opacity="0"/></radialGradient>
</defs>`;

export const DESENHO_DA_MAQUETE =
  DEFINICOES +
  '<ellipse cx="52" cy="470" rx="640" ry="270" fill="url(#maquete-sombra-da-base)"/>' +
  `<g class="terreno">${terreno()}</g>` +
  `<g class="sombras" clip-path="url(#maquete-dentro-do-muro)">${sombras()}</g>` +
  `<g>${montar(pecasDoFundo())}</g>` +
  '<g data-camada="rua-interna"></g><g data-camada="cancela"></g><g data-camada="passagem"></g><g data-camada="sinal"></g>' +
  `<g>${montar(pecasDaFrente())}</g>` +
  '<g data-camada="lazer"></g><g data-camada="estacionamento"></g>' +
  `<g>${montar([muro(13.6, 6.4)])}</g>` +
  '<g data-camada="rua-externa"></g><g data-camada="ciclovia"></g>';
