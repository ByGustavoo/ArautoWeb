import { expect, it } from 'vitest';
import { calcularAndamento, descreverTempoRestante } from './turno';

const INICIO = '2026-12-26T18:00';
const FIM = '2026-12-27T06:00';

it('calcula o andamento, inclusive no turno que vira a noite', () => {
  expect(calcularAndamento('2026-12-26T06:00', '2026-12-26T18:00', '2026-12-26T14:32')).toEqual({
    percentual: 71,
    minutosRestantes: 208,
  });
  expect(calcularAndamento(INICIO, FIM, '2026-12-27T00:00')).toEqual({ percentual: 50, minutosRestantes: 360 });
});

it('não passa dos limites do turno', () => {
  expect(calcularAndamento(INICIO, FIM, '2026-12-26T17:00').percentual).toBe(0);
  expect(calcularAndamento(INICIO, FIM, '2026-12-27T07:00')).toEqual({ percentual: 100, minutosRestantes: 0 });
});

it.each([
  [208, 'Faltam 3h28'],
  [120, 'Faltam 2h'],
  [65, 'Falta 1h05'],
  [45, 'Faltam 45min'],
  [1, 'Falta 1min'],
  [0, 'Turno encerrado'],
])('descreve %i minutos restantes', (minutos, texto) => {
  expect(descreverTempoRestante(minutos)).toBe(texto);
});
