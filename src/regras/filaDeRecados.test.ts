import { expect, it } from 'vitest';
import { abrirFila, andarNaFila } from './filaDeRecados';

const fila = abrirFila(['a', 'b', 'c']);

it('anda para os dois lados e dá a volta', () => {
  expect(andarNaFila(fila, 1).posicao).toBe(1);
  expect(andarNaFila(fila, -1).posicao).toBe(2);
  expect(andarNaFila({ ...fila, posicao: 2 }, 1).posicao).toBe(0);
});

it('tira o recado resolvido ao passar para outro', () => {
  expect(andarNaFila({ ...fila, posicao: 1, resolvido: true }, 1)).toEqual({ recados: ['a', 'c'], posicao: 1, resolvido: false });
  expect(andarNaFila({ ...fila, posicao: 1, resolvido: true }, -1)).toEqual({ recados: ['a', 'c'], posicao: 0, resolvido: false });
  expect(andarNaFila({ ...fila, posicao: 2, resolvido: true }, 1).posicao).toBe(0);
  expect(andarNaFila({ ...fila, posicao: 0, resolvido: true }, -1).posicao).toBe(1);
});

it('fica vazia depois do último resolvido', () => {
  expect(andarNaFila({ recados: ['a'], posicao: 0, resolvido: true }, 1)).toEqual(abrirFila([]));
});
