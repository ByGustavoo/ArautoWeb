import { expect, it } from 'vitest';
import { diasEntre, formatarAgora, formatarHoraCurta, formatarMomento } from './datas';

it('conta dias de calendário, sem olhar a hora', () => {
  expect(diasEntre('2026-12-15T23:50', '2026-12-26T00:10')).toBe(11);
  expect(diasEntre('2026-12-26T08:00', '2026-12-26T14:32')).toBe(0);
});

it('escreve o dia e a hora do cabeçalho', () => {
  expect(formatarAgora('2026-12-26T14:32')).toBe('Sábado, 26 de dezembro, 14:32');
  expect(formatarAgora('2026-12-28T06:00')).toBe('Segunda, 28 de dezembro, 06:00');
});

it('encurta a hora cheia', () => {
  expect(formatarHoraCurta('2026-12-26T06:00')).toBe('06h');
  expect(formatarHoraCurta('2026-12-26T18:30')).toBe('18h30');
});

it('diz hoje, ontem ou a data', () => {
  const agora = '2026-12-26T14:32';
  expect(formatarMomento('2026-12-26T05:52', agora)).toBe('hoje às 05:52');
  expect(formatarMomento('2026-12-25T23:10', agora)).toBe('ontem às 23:10');
  expect(formatarMomento('2026-12-24T17:58', agora)).toBe('24/12 às 17:58');
});
