import { expect, it } from 'vitest';
import { descreverEspera, estaParada } from './encomendas';

it('considera parada a partir de sete dias', () => {
  expect(estaParada('2026-12-19T23:00', '2026-12-26T01:00')).toBe(true);
  expect(estaParada('2026-12-20T01:00', '2026-12-26T23:00')).toBe(false);
});

it('descreve há quanto tempo a encomenda espera', () => {
  expect([0, 1, 11].map(descreverEspera)).toEqual(['hoje', '1 dia', '11 dias']);
});
