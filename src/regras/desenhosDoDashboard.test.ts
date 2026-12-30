import { expect, it } from 'vitest';
import { somarDias } from '@/utils/datas';
import { agruparMovimento, arrumarQuadrados, medirTrilho, posicionarNoPeriodo, tracarCurva } from './desenhosDoDashboard';

const HOJE = '2026-12-26';
const dias = (quantos: number, total: number) =>
  Array.from({ length: quantos }, (_, indice) => ({
    dia: somarDias(HOJE, indice + 1 - quantos),
    visitantes: total,
    entregadores: 1,
  }));

it('resume o movimento em até 15 pontos, sem contar hoje', () => {
  expect(agruparMovimento(dias(7, 10), HOJE)).toEqual(Array(6).fill(11));
  expect(agruparMovimento(dias(30, 10), HOJE)).toHaveLength(15);
  expect(agruparMovimento(dias(90, 10), HOJE).length).toBeLessThanOrEqual(15);
  expect(agruparMovimento(dias(1, 10), HOJE)).toEqual([]);
});

it('traça a curva de ponta a ponta sem passar da altura', () => {
  const curva = tracarCurva([10, 40, 5, 22], 170, 40);
  const pontos = [...curva.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
  expect([pontos[0]?.x, pontos.at(-1)?.x]).toEqual([0, 170]);
  expect(pontos.every(({ y }) => y >= 0 && y <= 40)).toBe(true);
  expect(curva).not.toContain('NaN');
});

it('não desenha curva com menos de dois pontos nem quebra com tudo zerado', () => {
  expect(tracarCurva([12], 170, 40)).toBe('');
  expect(tracarCurva([0, 0, 0], 170, 40)).not.toContain('NaN');
});

it('deixa folga no fim do trilho e aguenta um dia sem movimento', () => {
  const trilho = medirTrilho(23, 17);
  expect(trilho.atual).toBeCloseTo(83.3, 1);
  expect(trilho.normal).toBeCloseTo(61.6, 1);
  expect(medirTrilho(0, 0)).toEqual({ atual: 0, normal: 0 });
});

it('mostra um quadrado por encomenda enquanto couber em duas linhas', () => {
  expect(arrumarQuadrados(3)).toEqual({ colunas: 7, linhas: 1 });
  expect(arrumarQuadrados(14)).toEqual({ colunas: 7, linhas: 2 });
  expect(arrumarQuadrados(28)).toEqual({ colunas: 14, linhas: 2 });
  expect(arrumarQuadrados(29)).toBeNull();
});

it('coloca cada negada no lugar dela dentro do período', () => {
  const periodo = { inicio: '2026-12-17', fim: HOJE };
  expect(posicionarNoPeriodo('2026-12-17T00:00', periodo)).toBe(0);
  expect(posicionarNoPeriodo('2026-12-22T00:00', periodo)).toBe(50);
  expect(posicionarNoPeriodo('2026-12-26T12:00', periodo)).toBe(95);
});
