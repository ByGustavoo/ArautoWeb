import { expect, it } from 'vitest';
import { quadrosDaContagem } from './contagem';

it('sai do número antigo e termina exatamente no novo', () => {
  const subindo = quadrosDaContagem(0, 1188);
  const descendo = quadrosDaContagem(3501, 282);
  expect([subindo[0], subindo.at(-1)]).toEqual([0, 1188]);
  expect([descendo[0], descendo.at(-1)]).toEqual([3501, 282]);
});

it('nunca volta para trás no meio da contagem', () => {
  const andaSo = (quadros: number[], sentido: 1 | -1) =>
    quadros.every((valor, indice) => indice === 0 || (valor - (quadros[indice - 1] ?? 0)) * sentido >= 0);
  expect(andaSo(quadrosDaContagem(17, 3501), 1)).toBe(true);
  expect(andaSo(quadrosDaContagem(15, 2), -1)).toBe(true);
});
