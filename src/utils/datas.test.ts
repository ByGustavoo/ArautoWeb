import { expect, it } from 'vitest';
import {
  diasEntre,
  escreverDataHoraLocal,
  formatarDiaCurto,
  formatarDiaDaVisita,
  formatarDiaPorExtenso,
  formatarHoraCurta,
  formatarMes,
  formatarMomento,
  minutosEntre,
  somarDias,
} from './datas';

it('conta dias de calendário, sem olhar a hora', () => {
  expect(diasEntre('2026-12-15T23:50', '2026-12-26T00:10')).toBe(11);
  expect(diasEntre('2026-12-26T08:00', '2026-12-26T14:32')).toBe(0);
});

it('conta minutos e soma dias, inclusive na virada', () => {
  expect(minutosEntre('2026-12-25T23:55', '2026-12-26T00:05')).toBe(10);
  expect(somarDias('2026-12-01', -1)).toBe('2026-11-30');
  expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
});

it('escreve o dia do cabeçalho, inteiro e curto', () => {
  expect(formatarDiaPorExtenso('2026-12-26T14:32')).toBe('Sábado, 26 de dezembro');
  expect(formatarDiaPorExtenso('2026-12-28T06:00')).toBe('Segunda, 28 de dezembro');
  expect(formatarDiaCurto('2026-12-26T14:32')).toBe('Sáb., 26/12');
});

it('escreve o mês do calendário', () => {
  expect(formatarMes('2026-12-26')).toBe('Dezembro de 2026');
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

it('escreve o dia e a hora do computador, com dois dígitos e sem passar para o horário de Londres', () => {
  expect(escreverDataHoraLocal(new Date(2027, 0, 5, 9, 4, 59))).toBe('2027-01-05T09:04');
  expect(escreverDataHoraLocal(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31T23:59');
});
