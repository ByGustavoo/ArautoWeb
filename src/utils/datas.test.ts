import { expect, it } from 'vitest';
import {
  diasEntre,
  formatarDiaCurto,
  formatarDiaDaVisita,
  formatarDiaPorExtenso,
  formatarHoraCurta,
  formatarMomento,
} from './datas';

it('conta dias de calendário, sem olhar a hora', () => {
  expect(diasEntre('2026-12-15T23:50', '2026-12-26T00:10')).toBe(11);
  expect(diasEntre('2026-12-26T08:00', '2026-12-26T14:32')).toBe(0);
});

it('escreve o dia do cabeçalho, inteiro e curto', () => {
  expect(formatarDiaPorExtenso('2026-12-26T14:32')).toBe('Sábado, 26 de dezembro');
  expect(formatarDiaPorExtenso('2026-12-28T06:00')).toBe('Segunda, 28 de dezembro');
  expect(formatarDiaCurto('2026-12-26T14:32')).toBe('Sáb., 26/12');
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

it('data as visitas, com o ano só quando é outro', () => {
  const agora = '2026-12-26T14:32';
  expect(formatarDiaDaVisita('2026-12-26T00:01', agora)).toBe('Hoje');
  expect(formatarDiaDaVisita('2026-12-19T16:40', agora)).toBe('Sáb. 19/12');
  expect(formatarDiaDaVisita('2025-12-26T10:00', agora)).toBe('26/12/2025');
});
