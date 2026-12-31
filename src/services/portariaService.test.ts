import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { listarEncomendasPendentes } from './encomendasService';
import { buscarPainelDaPortaria, buscarResumoDaPortaria } from './portariaService';

it('traz os números combinados para o dia de exemplo', async () => {
  const [painel, resumo] = await Promise.all([buscarPainelDaPortaria(IDS_FICTICIOS.marcos), buscarResumoDaPortaria(IDS_FICTICIOS.marcos)]);
  expect(painel.entradasDeHoje).toHaveLength(23);
  expect(painel.entradasDeHoje.filter(({ tipo }) => tipo === 'VISITANTE')).toHaveLength(14);
  expect(painel.autorizacoesDeHoje.filter(({ entrouEm }) => entrouEm)).toHaveLength(2);
  expect(painel.recadosEmAberto.map(({ lido }) => lido)).toEqual([false, true, true]);
  expect(listarEncomendasPendentes().slice(0, 4).map(({ diasParada }) => diasParada)).toEqual([11, 9, 7, 4]);
  expect(resumo).toMatchObject({ encomendasPendentes: 14, recadosEmAberto: 3, recadosNaoLidos: 1, recadoMaisNovo: '2026-12-26T11:40' });
  expect(resumo.encomendasParadas.map(({ ramal, diasParada }) => [ramal, diasParada])).toEqual([
    ['3604', 11],
    ['1306', 9],
    ['2101', 7],
  ]);
});
