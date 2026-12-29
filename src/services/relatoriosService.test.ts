import { expect, it } from 'vitest';
import { periodoAteHoje, somarEntradas, somarUnidades } from '@/regras/movimentoNoPeriodo';
import { buscarDashboard } from './dashboardService';
import { buscarRelatorio } from './relatoriosService';

const HOJE = '2026-12-26';
const helena = { perfil: 'SINDICO' } as const;

it('soma todas as unidades, e não só as que aparecem no ranking', async () => {
  const relatorio = await buscarRelatorio(periodoAteHoje(30, HOJE), helena);
  expect(somarUnidades(relatorio.visitasPorUnidade)).toBe(1188);
  expect(somarUnidades(relatorio.visitasPorUnidade)).toBe(somarEntradas(relatorio.entradasPorDia).total);
  expect(somarUnidades(relatorio.encomendasPorUnidade)).toBe(268);
});

it('mostra os mesmos números do Dashboard em qualquer período', async () => {
  const periodos = [periodoAteHoje(7, HOJE), periodoAteHoje(90, HOJE), { inicio: '2026-12-10', fim: '2026-12-18' }];
  await Promise.all(
    periodos.map(async (periodo) => {
      const [relatorio, dashboard] = await Promise.all([
        buscarRelatorio(periodo, helena),
        buscarDashboard(periodo, helena),
      ]);
      expect(dashboard).toMatchObject(relatorio);
    }),
  );
});

it('não abre para o porteiro', async () => {
  await expect(buscarRelatorio(periodoAteHoje(30, HOJE), { perfil: 'PORTEIRO' })).rejects.toThrow('Só o síndico');
});
