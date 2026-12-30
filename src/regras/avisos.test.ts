import { expect, it } from 'vitest';
import { descreverAvisos, explicarAvisos } from './avisos';

it('conta as encomendas paradas e diz o que fazer', () => {
  const ler = (paradas: number) => [descreverAvisos(paradas), explicarAvisos(paradas)];
  expect(ler(0)).toEqual(['Nenhum aviso', 'Encomendas paradas há 7 dias ou mais aparecem aqui.']);
  expect(ler(1)).toEqual(['1 encomenda parada', 'Chegou há 7 dias ou mais. Interfone para avisar.']);
  expect(ler(3)).toEqual(['3 encomendas paradas', 'Chegaram há 7 dias ou mais. Interfone para avisar.']);
});
