import { expect, it } from 'vitest';
import { unidadeCombina } from './filtroDeUnidades';

it('acha a unidade de qualquer jeito que ela for digitada', () => {
  const apartamento = { bloco: 'B', apartamento: '304' };
  expect(['b304', 'B — 304', 'b 3', '304', ''].every((texto) => unidadeCombina(apartamento, texto))).toBe(true);
  expect(unidadeCombina(apartamento, 'c304')).toBe(false);
  expect(['casa 8', 'casa08', '08'].every((texto) => unidadeCombina({ casa: '08' }, texto))).toBe(true);
  expect(unidadeCombina({ bloco: '10A', apartamento: '23' }, '10a 23')).toBe(true);
});
