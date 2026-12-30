import { describe, expect, it } from 'vitest';
import { VISITAS_DA_MAQUETE } from '@/mocks/visitasDaMaquete';
import { criarCorpo } from './corpo';
import type { Pose } from './corpo';
import { LARGURA_DO_VEICULO, VEICULOS_FIXOS, X_DA_VAGA, meioComprimento, tracadosDaVaga } from './estacionamento';

const FOLGA_MINIMA = 0.1;
const PASSOS_POR_TRECHO = 40;

type Canto = [number, number];

function percorrer(tracado: string): Pose[] {
  const poses: Pose[] = [];
  let atual: Canto = [0, 0];
  for (const [, comando, texto = ''] of tracado.matchAll(/([MLQ])([^MLQ]+)/g)) {
    const numeros = texto.trim().split(' ').map(Number);
    const fim = numeros.slice(-2) as Canto;
    if (comando !== 'M') {
      const inicio = atual;
      const meio: Canto =
        comando === 'Q' ? (numeros.slice(0, 2) as Canto) : [(inicio[0] + fim[0]) / 2, (inicio[1] + fim[1]) / 2];
      for (let passo = 0; passo <= PASSOS_POR_TRECHO; passo += 1) {
        const t = passo / PASSOS_POR_TRECHO;
        const em = (eixo: 0 | 1) => (1 - t) ** 2 * inicio[eixo] + 2 * (1 - t) * t * meio[eixo] + t ** 2 * fim[eixo];
        const rumo = (eixo: 0 | 1) => (1 - t) * (meio[eixo] - inicio[eixo]) + t * (fim[eixo] - meio[eixo]);
        poses.push({ x: em(0), y: em(1), angulo: Math.atan2(rumo(1), rumo(0)) });
      }
    }
    atual = fim;
  }
  return poses;
}

function cantos(pose: Pose, metade: number): Canto[] {
  const { ponto } = criarCorpo(pose);
  return [
    [metade, LARGURA_DO_VEICULO],
    [metade, -LARGURA_DO_VEICULO],
    [-metade, -LARGURA_DO_VEICULO],
    [-metade, LARGURA_DO_VEICULO],
  ].map(([frente = 0, lado = 0]) => {
    const [x, y] = ponto(frente, lado);
    return [x, y];
  });
}

function folga(primeiro: Canto[], segundo: Canto[], angulos: number[]): number {
  const eixos = angulos.flatMap((angulo) => [angulo, angulo + Math.PI / 2]);
  return Math.max(
    ...eixos.map((eixo) => {
      const projetar = (lista: Canto[]) => lista.map(([x, y]) => x * Math.cos(eixo) + y * Math.sin(eixo));
      const a = projetar(primeiro);
      const b = projetar(segundo);
      return Math.max(Math.min(...a) - Math.max(...b), Math.min(...b) - Math.max(...a));
    }),
  );
}

const ocupantes = [
  ...VEICULOS_FIXOS.map(({ pose }) => ({ vaga: null, pose, metade: meioComprimento() })),
  ...VISITAS_DA_MAQUETE.map(({ vaga, veiculo }) => ({
    vaga,
    pose: { x: X_DA_VAGA, y: vaga, angulo: Math.PI },
    metade: meioComprimento(veiculo.furgao),
  })),
];

describe('manobras no estacionamento', () => {
  const casos = VISITAS_DA_MAQUETE.flatMap(({ nome, vaga, veiculo }) =>
    (['entrada', 'manobra', 'saida'] as const).map((trecho) => ({ nome, vaga, veiculo, trecho })),
  );

  it.each(casos)('o carro de $nome não encosta em nenhum outro na $trecho', ({ vaga, veiculo, trecho }) => {
    const parados = ocupantes.filter((ocupante) => ocupante.vaga !== vaga);
    const folgas = percorrer(tracadosDaVaga(vaga)[trecho]).flatMap((pose) =>
      parados.map((parado) =>
        folga(cantos(pose, meioComprimento(veiculo.furgao)), cantos(parado.pose, parado.metade), [
          pose.angulo,
          parado.pose.angulo,
        ]),
      ),
    );
    expect(Math.min(...folgas)).toBeGreaterThan(FOLGA_MINIMA);
  });
});
