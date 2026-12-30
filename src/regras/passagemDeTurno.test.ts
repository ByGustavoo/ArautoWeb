import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import {
  apareceNosResolvidos,
  descreverFimDoTurno,
  descreverPendencias,
  descreverTurno,
  prepararRecado,
  validarRecado,
} from './passagemDeTurno';

const turno = {
  idPorteiro: IDS_FICTICIOS.marcos,
  porteiro: 'Marcos Ribeiro',
  inicio: '2026-12-26T06:00',
  fim: '2026-12-26T18:00',
  proximoPorteiro: 'Joana Melo',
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

it('descreve o turno e quanto falta para ele acabar', () => {
  expect(descreverTurno(turno)).toBe('Marcos Ribeiro, 06h às 18h. Joana Melo assume às 18h.');
  expect(descreverTurno({ ...turno, proximoPorteiro: null })).toBe('Marcos Ribeiro, 06h às 18h.');
  expect(descreverFimDoTurno(turno, '2026-12-26T14:32')).toBe('Seu turno vai até as 18h, faltam 3h28.');
  expect(descreverFimDoTurno(turno, '2026-12-26T18:05')).toBe('Seu turno acabou às 18h.');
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
