import { expect, it } from 'vitest';
import { descreverEncomendas, descreverRecados } from './pendenciasDoTurno';

const AGORA = '2026-12-26T14:32';

it('conta os recados e diz de quando é o mais novo', () => {
  expect(descreverRecados({ recadosEmAberto: 3, recadoMaisNovo: '2026-12-26T11:40' }, AGORA)).toEqual({
    titulo: '3 recados para resolver',
    detalhe: 'O mais novo é de hoje às 11:40',
  });
  expect(descreverRecados({ recadosEmAberto: 1, recadoMaisNovo: '2026-12-24T17:58' }, AGORA)).toEqual({
    titulo: '1 recado para resolver',
    detalhe: 'É de 24/12 às 17:58',
  });
});

it('conta as encomendas e avisa das paradas', () => {
  expect(descreverEncomendas(14, 3)).toEqual({ titulo: '14 encomendas para retirar', detalhe: '3 paradas há 7 dias ou mais' });
  expect(descreverEncomendas(1, 1)).toEqual({ titulo: '1 encomenda para retirar', detalhe: '1 parada há 7 dias ou mais' });
  expect(descreverEncomendas(2, 0).detalhe).toBeNull();
});

it('diz quando não há nada pendente', () => {
  expect(descreverRecados({ recadosEmAberto: 0, recadoMaisNovo: null }, AGORA).titulo).toBe('Nenhum recado para resolver');
  expect(descreverEncomendas(0, 0).titulo).toBe('Nenhuma encomenda para retirar');
});
