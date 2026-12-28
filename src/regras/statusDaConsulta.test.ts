import { expect, it } from 'vitest';
import { definirStatus, valeEm } from './statusDaConsulta';

const ninguem = { bloqueada: false, moradora: false, autorizada: false, visitas: 0 };

it('põe o bloqueio acima de tudo', () => {
  expect(definirStatus({ bloqueada: true, moradora: true, autorizada: true, visitas: 9 })).toBe('BLOQUEADO');
});

it('separa morador, autorizado, conhecido e novo', () => {
  expect(definirStatus({ ...ninguem, moradora: true, autorizada: true })).toBe('MORADOR');
  expect(definirStatus({ ...ninguem, autorizada: true })).toBe('AUTORIZADO');
  expect(definirStatus({ ...ninguem, visitas: 1 })).toBe('CONHECIDO');
  expect(definirStatus(ninguem)).toBe('NOVO');
});

it('confere a validade no dia, incluindo as pontas do período', () => {
  const sabado = '2026-12-26T14:32';
  expect(valeEm({ tipo: 'UM_DIA', dia: '2026-12-26' }, sabado)).toBe(true);
  expect(valeEm({ tipo: 'UM_DIA', dia: '2026-12-27' }, sabado)).toBe(false);
  expect(valeEm({ tipo: 'PERIODO', inicio: '2026-12-24', fim: '2026-12-26' }, sabado)).toBe(true);
  expect(valeEm({ tipo: 'PERIODO', inicio: '2026-12-26', fim: '2026-12-30' }, sabado)).toBe(true);
  expect(valeEm({ tipo: 'PERIODO', inicio: '2026-12-27', fim: '2026-12-30' }, sabado)).toBe(false);
  expect(valeEm({ tipo: 'DIAS_DA_SEMANA', dias: [2, 6] }, sabado)).toBe(true);
  expect(valeEm({ tipo: 'DIAS_DA_SEMANA', dias: [1, 3] }, sabado)).toBe(false);
});
