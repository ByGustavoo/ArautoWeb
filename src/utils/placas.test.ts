import { expect, it } from 'vitest';
import { formatarPlaca, placaValida } from './placas';

it('aceita a placa antiga e a Mercosul, com ou sem separador', () => {
  expect(['ABC-1234', 'abc1d23', 'abc 1d23', 'ABC1234'].every(placaValida)).toBe(true);
  expect(['AB-12', 'ABCD123', 'ABC12D3', ''].some(placaValida)).toBe(false);
});

it('mostra o hífen só na placa antiga', () => {
  expect(formatarPlaca('ght5031')).toBe('GHT-5031');
  expect(formatarPlaca('fhn-2b47')).toBe('FHN2B47');
});
