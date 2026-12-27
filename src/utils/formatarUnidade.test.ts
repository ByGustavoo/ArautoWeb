import { describe, expect, it } from 'vitest';
import { formatarUnidade } from './formatarUnidade';

describe('formatarUnidade', () => {
  it.each([
    ['C', '201', 'C — 201'],
    ['10A', '23', '10A — 23'],
    ['Torre Sul', '1204', 'Torre Sul — 1204'],
  ])('separa o bloco %s do apartamento %s com travessão', (bloco, apartamento, esperado) => {
    expect(formatarUnidade({ bloco, apartamento })).toBe(esperado);
  });

  it('mostra a casa pelo número', () => {
    expect(formatarUnidade({ casa: '08' })).toBe('Casa 08');
  });
});
