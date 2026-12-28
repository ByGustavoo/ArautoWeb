import { expect, it } from 'vitest';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { filtrarMovimento, montarMovimento, nomearDiaDoMovimento } from './movimentoDaUnidade';

const B304 = { bloco: 'B', apartamento: '304' };
const entrada: RegistroDeEntradaResponseDTO = {
  id: 1, nome: 'Marina Teles', tipo: 'VISITANTE', empresa: null, placa: null, unidade: B304, dataHora: '2026-12-19T16:40',
  situacao: 'REGISTRADA', liberadoPor: 'Renata Dias', autorizacao: null, porteiro: 'Marcos Ribeiro', motivo: null, anulacao: null,
};
const retirada: RetiradaResponseDTO = {
  id: 9, unidade: B304, destinatario: 'Renata Dias', volumes: 2, descricao: 'caixa', transportadora: 'Shopee', chegada: '2026-12-14T10:00',
  recebidaPor: 'Marcos Ribeiro', ramal: '2304', diasParada: 1, retiradaPor: 'Pedro Dias', retiradaEm: '2026-12-15T19:05', entreguePor: 'Joana Melo',
};
const pendente = { ...retirada, id: 10, volumes: 1, transportadora: null, chegada: '2026-12-22T11:30' };
const itens = montarMovimento({
  entradas: [
    entrada,
    { ...entrada, id: 2, situacao: 'NEGADA', liberadoPor: null, motivo: null, dataHora: '2026-12-20T10:00' },
    { ...entrada, id: 3, situacao: 'ANULADA' },
  ],
  encomendasPendentes: [pendente],
  encomendasRetiradas: [retirada],
});

it('junta entradas e encomendas, da mais nova para a mais antiga, sem as anuladas', () => {
  expect(itens.map(({ id }) => id)).toEqual(['chegada-10', 'entrada-2', 'entrada-1', 'retirada-9', 'chegada-9']);
});

it('conta o que aconteceu e só oferece entregar o que está na portaria', () => {
  expect(itens.map(({ titulo, detalhe, idParaEntregar }) => [titulo, detalhe, idParaEntregar])).toEqual([
    ['Chegou 1 caixa', 'Para Renata Dias, ainda não retirada', 10],
    ['Marina Teles não entrou', 'Visitante. Sem motivo informado', null],
    ['Marina Teles entrou', 'Visitante, entrada liberada por Renata Dias', null],
    ['Pedro Dias retirou 2 caixas', 'Shopee', null],
    ['Chegaram 2 caixas', 'Shopee', null],
  ]);
});

it('filtra entradas e encomendas', () => {
  expect(filtrarMovimento(itens, 'ENTRADAS')).toHaveLength(2);
  expect(filtrarMovimento(itens, 'ENCOMENDAS')).toHaveLength(3);
  expect(filtrarMovimento(itens, 'TUDO')).toHaveLength(5);
});

it('nomeia o dia', () => {
  const agora = '2026-12-26T14:32';
  expect(['2026-12-26T10:00', '2026-12-25T23:59', '2026-12-22T11:30'].map((dia) => nomearDiaDoMovimento(dia, agora))).toEqual(['Hoje', 'Ontem', '22/12']);
});
