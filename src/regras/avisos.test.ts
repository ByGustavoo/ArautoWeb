import { expect, it } from 'vitest';
import { descreverAvisos, explicarAvisos } from './avisos';

const ler = (pedidosDeSenha: number, encomendasParadas: number) => {
  const totais = { pedidosDeSenha, encomendasParadas };
  return [descreverAvisos(totais), explicarAvisos(totais)];
};

it('fala só de encomendas quando ninguém pediu senha', () => {
  expect(ler(0, 0)).toEqual(['Nenhum aviso', 'Encomendas paradas há 7 dias ou mais aparecem aqui.']);
  expect(ler(0, 1)).toEqual(['1 encomenda parada', 'Chegou há 7 dias ou mais. Interfone para avisar.']);
  expect(ler(0, 3)).toEqual(['3 encomendas paradas', 'Chegaram há 7 dias ou mais. Interfone para avisar.']);
});

it('soma os pedidos de senha com as encomendas', () => {
  expect(ler(1, 3)).toEqual(['4 avisos', '1 pedido de senha e 3 encomendas paradas.']);
  expect(ler(2, 1)).toEqual(['3 avisos', '2 pedidos de senha e 1 encomenda parada.']);
});

it('pede para confirmar com a pessoa quando só há pedidos de senha', () => {
  expect(ler(1, 0)).toEqual(['1 pedido de senha', 'Confirme com a pessoa antes de gerar a senha.']);
  expect(ler(2, 0)[0]).toBe('2 pedidos de senha');
});
