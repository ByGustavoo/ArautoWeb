import { expect, it } from 'vitest';
import { formatarContagem } from './formatarContagem';

it.each([
  [300, '5:00'],
  [297, '4:57'],
  [60, '1:00'],
  [9, '0:09'],
  [0, '0:00'],
])('mostra %i segundos como %s', (segundos, texto) => {
  expect(formatarContagem(segundos)).toBe(texto);
});
