import { expect, it } from 'vitest';
import { cabemAsUltimasEntradas } from './ladoDaPortaria';

it('mostra as últimas entradas quando sobra espaço depois dos esperados', () => {
  expect([0, 1, 2, 3, 4].map(cabemAsUltimasEntradas)).toEqual([true, true, true, false, false]);
});
