import { expect, it } from 'vitest';
import { periodoAteHoje, somarEntradas } from '@/regras/movimentoNoPeriodo';
import type { TotalDaUnidadeResponseDTO } from '@/types/dto/dashboard';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { registrarEntradaNegada } from './consultaService';
import { buscarDashboard } from './dashboardService';
import { buscarPaginaDaUnidade } from './unidadesService';

const HOJE = '2026-12-26';
const helena = { perfil: 'SINDICO' } as const;
const resumir = (totais: TotalDaUnidadeResponseDTO[]) =>
  totais.slice(0, 6).map(({ unidade, total }) => `${chaveDaUnidade(unidade)}: ${total}`);

it('traz os números combinados dos últimos 30 dias', async () => {
  const dados = await buscarDashboard(periodoAteHoje(30, HOJE), helena);
  expect(somarEntradas(dados.entradasPorDia)).toEqual({ visitantes: 700, entregadores: 488, total: 1188 });
  expect(dados.entradasPorDia).toHaveLength(30);
  expect(dados).toMatchObject({
    entradasNegadas: 7,
    entradasDeHoje: 23,
    normalAteEstaHora: 17,
    ultimaNegadaEm: '2026-12-26T11:36',
    periodoAnterior: { entradas: 1164, negadas: 4 },
    negadasDeHoje: { total: 1, ultimaEm: '2026-12-26T11:36' },
  });
  expect(resumir(dados.visitasPorUnidade)).toEqual([
    'b-304: 31',
    'a-503: 28',
    'c-201: 24',
    'casa-08: 22',
    'b-702: 19',
    'a-102: 17',
  ]);
  expect(dados.visitasPorUnidade.slice(0, 5).map(({ titular }) => titular)).toEqual([
    'Renata Dias',
    'Lúcia Neri',
    'Regina Vasques',
    'Ivo Sampaio',
    'Rui Teixeira',
  ]);
  expect(resumir(dados.encomendasPorUnidade)).toEqual([
    'b-304: 14',
    'c-105: 12',
    'a-306: 11',
    'a-205: 9',
    'b-101: 8',
    'c-604: 7',
  ]);
  expect(dados.encomendasPorUnidade.reduce((soma, { total }) => soma + total, 0)).toBe(268);
  expect(dados.encomendasPendentes.slice(0, 3).map(({ diasParada }) => diasParada)).toEqual([11, 9, 7]);
});

it('soma os mesmos registros que a página da unidade mostra', async () => {
  const periodo = periodoAteHoje(30, HOJE);
  const [{ visitasPorUnidade, encomendasPorUnidade }, pagina] = await Promise.all([
    buscarDashboard(periodo, helena),
    buscarPaginaDaUnidade('b-304'),
  ]);
  const entradas = pagina?.entradas.filter(({ dataHora }) => dataHora >= periodo.inicio) ?? [];
  const retiradas = pagina?.encomendasRetiradas ?? [];
  const encomendas = [...(pagina?.encomendasPendentes ?? []), ...retiradas];
  expect(visitasPorUnidade[0]?.total).toBe(entradas.length);
  expect(encomendasPorUnidade[0]?.total).toBe(encomendas.filter(({ chegada }) => chegada >= periodo.inicio).length);
  expect(retiradas.every(({ chegada, retiradaEm }) => retiradaEm >= chegada)).toBe(true);
});

it('muda com o período e tem movimento nos 90 dias', async () => {
  const [semana, trimestre] = await Promise.all([
    buscarDashboard(periodoAteHoje(7, HOJE), helena),
    buscarDashboard(periodoAteHoje(90, HOJE), helena),
  ]);
  expect(semana.entradasPorDia).toHaveLength(7);
  expect(trimestre.entradasPorDia).toHaveLength(90);
  expect(trimestre.entradasPorDia.every(({ visitantes, entregadores }) => visitantes > 0 && entregadores > 0)).toBe(true);
  expect(trimestre.entradasNegadas).toBe(15);
  expect(trimestre.periodoAnterior).toBeNull();
  expect(semana.periodoAnterior?.entradas).toBeGreaterThan(200);
});

it('conta a entrada negada agora e não abre para o porteiro', async () => {
  await registrarEntradaNegada(
    { nome: 'Leandro Pires', tipo: 'VISITANTE', empresa: null, placa: null, documento: null, unidade: null, motivo: null },
    'Marcos Ribeiro',
  );
  const { negadasDeHoje, entradasNegadas } = await buscarDashboard(periodoAteHoje(30, HOJE), helena);
  expect({ negadasDeHoje, entradasNegadas }).toEqual({
    negadasDeHoje: { total: 2, ultimaEm: '2026-12-26T14:32' },
    entradasNegadas: 8,
  });
  await expect(buscarDashboard(periodoAteHoje(30, HOJE), { perfil: 'PORTEIRO' })).rejects.toThrow('Só o síndico');
});
