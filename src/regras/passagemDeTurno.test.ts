import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import {
  apareceNosResolvidos,
  descreverPendencias,
  descreverTurno,
  explicarQuemPassa,
  prepararRecado,
  validarRecado,
} from './passagemDeTurno';

const turno = {
  idPorteiro: IDS_FICTICIOS.marcos,
  porteiro: 'Marcos Ribeiro',
  inicio: '2026-12-26T06:00',
};

it('exige o texto e o assunto do recado, com até 200 caracteres', () => {
  expect(validarRecado({ texto: '   ', categoria: null })).toEqual({
    texto: 'Escreva o recado.',
    categoria: 'Escolha o assunto.',
  });
  expect(validarRecado({ texto: 'a'.repeat(200), categoria: 'OUTRA' })).toEqual({});
  expect(validarRecado({ texto: 'a'.repeat(201), categoria: 'OUTRA' }).texto).toBe('Use até 200 caracteres.');
  expect(prepararRecado({ texto: 'Portão travado', categoria: null })).toBeNull();
  expect(prepararRecado({ texto: '  Portão travado ', categoria: 'MANUTENCAO' })).toEqual({
    texto: 'Portão travado',
    categoria: 'MANUTENCAO',
  });
});

it('mostra os resolvidos por 7 dias', () => {
  expect(apareceNosResolvidos('2026-12-19T23:59', '2026-12-26T14:32')).toBe(true);
  expect(apareceNosResolvidos('2026-12-18T23:59', '2026-12-26T14:32')).toBe(false);
});

it('diz quem está na portaria e desde quando', () => {
  const agora = '2026-12-26T14:32';
  expect(descreverTurno(turno, agora)).toBe('Marcos Ribeiro está na portaria desde as 06:00');
  expect(descreverTurno({ ...turno, inicio: '2026-12-26T01:10' }, agora)).toBe('Marcos Ribeiro está na portaria desde a 01:10');
  expect(descreverTurno({ ...turno, inicio: '2026-12-25T18:00' }, agora)).toBe('Marcos Ribeiro está na portaria desde ontem às 18:00');
  expect(descreverTurno(null, agora)).toBe('Ninguém está na portaria agora.');
});

it('explica quem pode passar o turno', () => {
  expect(explicarQuemPassa(turno)).toBe('Só quem está na portaria pode passar o turno. Agora é Marcos Ribeiro.');
  expect(explicarQuemPassa(null)).toContain('Ninguém está na portaria agora.');
});

it('descreve o que o próximo turno recebe', () => {
  const recado = { id: 1, categoria: 'OUTRA', texto: 'a', autor: 'b', dataHora: '2026-12-26T10:00', lido: true } as const;
  expect(
    descreverPendencias({ emAberto: [recado], autorizadosPorChegar: 4, encomendasPendentes: 14, encomendasParadas: 3 }),
  ).toEqual({
    recados: '1 recado para resolver',
    autorizados: '4 autorizados ainda não chegaram',
    encomendas: '14 encomendas para retirar, 3 há 7 dias ou mais',
  });
  expect(
    descreverPendencias({ emAberto: [], autorizadosPorChegar: 0, encomendasPendentes: 0, encomendasParadas: 0 }),
  ).toEqual({
    recados: 'Nenhum recado para resolver',
    autorizados: 'Nenhum autorizado por chegar',
    encomendas: 'Nenhuma encomenda para retirar',
  });
});
