import { expect, it } from 'vitest';
import { descreverValidade } from './descreverValidade';

const HOJE = '2026-12-26T14:32';

it('descreve a autorização de um dia', () => {
  expect(descreverValidade({ tipo: 'UM_DIA', dia: '2026-12-26' }, HOJE)).toBe('só hoje');
  expect(descreverValidade({ tipo: 'UM_DIA', dia: '2026-12-28' }, HOJE)).toBe('só em 28/12');
});

it('descreve o período, com o mês do início só quando muda', () => {
  expect(descreverValidade({ tipo: 'PERIODO', inicio: '2026-12-24', fim: '2026-12-28' }, HOJE)).toBe('24 a 28/12');
  expect(descreverValidade({ tipo: 'PERIODO', inicio: '2026-12-30', fim: '2027-01-02' }, HOJE)).toBe('30/12 a 02/01');
});

it('descreve os dias da semana', () => {
  expect(descreverValidade({ tipo: 'DIAS_DA_SEMANA', dias: [2, 6] }, HOJE)).toBe('ter. e sáb.');
});
