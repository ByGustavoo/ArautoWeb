import { expect, it } from 'vitest';
import { diasEntre, somarDias } from '@/utils/datas';
import { contarBarras, montarBarras, nomearBarra } from './barrasDoGrafico';

const HOJE = '2026-12-26';
const entre = (inicio: string, fim: string) =>
  Array.from({ length: diasEntre(inicio, fim) + 1 }, (_, indice) => ({
    dia: somarDias(inicio, indice),
    visitantes: 2,
    entregadores: 1,
  }));

it('mantém uma barra por dia até 45 dias', () => {
  expect(montarBarras(entre('2026-11-27', HOJE))).toHaveLength(30);
  expect(montarBarras(entre('2026-11-12', HOJE))).toHaveLength(45);
  expect([7, 30, 45].map(contarBarras)).toEqual([7, 30, 45]);
});

it('junta 90 dias em semanas de segunda a domingo, sem perder nenhuma entrada', () => {
  const barras = montarBarras(entre('2026-09-28', HOJE));
  expect(barras).toHaveLength(13);
  expect(contarBarras(90)).toBe(13);
  expect(barras[0]).toEqual({ inicio: '2026-09-28', fim: '2026-10-04', visitantes: 14, entregadores: 7 });
  expect(barras.at(-1)).toEqual({ inicio: '2026-12-21', fim: HOJE, visitantes: 12, entregadores: 6 });
  expect(barras.reduce((soma, { visitantes, entregadores }) => soma + visitantes + entregadores, 0)).toBe(270);
});

it('deixa a primeira semana menor quando o período começa no meio dela', () => {
  const [primeira, segunda] = montarBarras(entre('2026-10-01', '2026-12-20'));
  expect([primeira?.inicio, primeira?.fim]).toEqual(['2026-10-01', '2026-10-04']);
  expect(segunda?.inicio).toBe('2026-10-05');
});

it('diz a que dias cada barra se refere', () => {
  const nomear = (inicio: string, fim: string, hoje?: string) => nomearBarra({ inicio, fim }, true, hoje);
  expect(nomearBarra({ inicio: HOJE, fim: HOJE }, false, HOJE)).toBe('Sábado, 26 de dezembro');
  expect(nomear('2026-09-28', '2026-10-04', HOJE)).toBe('Semana de 28/09 a 04/10');
  expect(nomear('2026-10-01', '2026-10-04', HOJE)).toBe('De 01/10 a 04/10');
  expect(nomear('2026-12-21', HOJE, HOJE)).toBe('Esta semana, até hoje');
  expect(nomear('2026-12-21', HOJE)).toBe('De 21/12 a 26/12');
});
