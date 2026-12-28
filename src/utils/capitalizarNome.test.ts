import { expect, it } from 'vitest';
import { capitalizarNome } from './capitalizarNome';

it('ajeita o nome digitado com pressa', () => {
  expect(capitalizarNome('  leandro   pires ')).toBe('Leandro Pires');
  expect(capitalizarNome('ANA DOS SANTOS E SILVA')).toBe('Ana dos Santos e Silva');
  expect(capitalizarNome('')).toBe('');
});
