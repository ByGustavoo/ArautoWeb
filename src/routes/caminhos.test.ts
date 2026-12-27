import { expect, it } from 'vitest';
import { telaInicial } from './caminhos';

it('abre o porteiro na Portaria e o síndico no Dashboard', () => {
  expect(telaInicial('PORTEIRO')).toBe('/portaria');
  expect(telaInicial('SINDICO')).toBe('/dashboard');
});
