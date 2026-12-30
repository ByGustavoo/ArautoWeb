import { expect, it } from 'vitest';
import {
  calcularNormalAteEstaHora,
  compararNumeros,
  periodoAnterior,
  resumirDias,
  resumirHoje,
  resumirNegadas,
  resumirPendentes,
  resumirPeriodo,
} from './indicadores';

const AGORA = '2026-12-26T14:32';
const dia = (data: string, visitantes: number, entregadores = 0) => ({ dia: data, visitantes, entregadores });

it('compara com o mesmo número de dias logo antes, quando existe histórico', () => {
  expect(periodoAnterior({ inicio: '2026-11-27', fim: '2026-12-26' }, AGORA)).toEqual({
    inicio: '2026-10-28',
    fim: '2026-11-26',
  });
  expect(periodoAnterior({ inicio: '2026-12-10', fim: '2026-12-10' }, AGORA)).toEqual({
    inicio: '2026-12-09',
    fim: '2026-12-09',
  });
  expect(periodoAnterior({ inicio: '2026-09-28', fim: '2026-12-26' }, AGORA)).toBeNull();
});

it('calcula o normal só com o que chegou até esta hora nos 30 dias anteriores', () => {
  const vezes = (quantas: number, dataHora: string) => Array.from({ length: quantas }, () => ({ dataHora }));
  const entradas = [
    ...vezes(60, '2026-12-25T14:32'),
    ...vezes(90, '2026-12-25T14:33'),
    ...vezes(90, '2026-12-26T09:00'),
    ...vezes(90, '2026-11-25T09:00'),
  ];
  expect(calcularNormalAteEstaHora(entradas, AGORA)).toBe(2);
});

it('tira a média e o dia mais calmo sem contar hoje, que ainda não terminou', () => {
  const dias = [dia('2026-12-23', 20, 9), dia('2026-12-24', 30, 11), dia('2026-12-25', 31, 25), dia('2026-12-26', 14, 9)];
  expect(resumirDias(dias, AGORA)).toEqual({
    media: 42,
    maisCheio: { dia: '2026-12-25', total: 56, quando: 'sexta, 25/12' },
    maisCalmo: { dia: '2026-12-23', total: 29, quando: 'quarta, 23/12' },
  });
  expect(resumirDias(dias.slice(-2), AGORA)).toBeNull();
});

it('conta hoje como o dia mais cheio quando ele já passou dos outros', () => {
  const dias = [dia('2026-12-24', 10), dia('2026-12-25', 12), dia('2026-12-26', 15)];
  expect(resumirDias(dias, AGORA)?.maisCheio.total).toBe(15);
});

it('mostra quanto as entradas mudaram em relação ao período anterior', () => {
  const entradasPorDia = [dia('2026-12-25', 60, 40), dia('2026-12-26', 1, 1)];
  const comparar = (entradas: number) => resumirPeriodo({ entradasPorDia, periodoAnterior: { entradas, negadas: 0 } });
  expect(comparar(100)).toMatchObject({
    valor: '102',
    detalhe: 'Nos 2 dias anteriores foram 100',
    selo: { tom: 'movimento', icone: 'sobe', texto: '2%', leitura: 'a mais' },
  });
  expect(comparar(204).selo).toMatchObject({ tom: 'movimento', icone: 'desce', texto: '50%', leitura: 'a menos' });
  expect(comparar(102).selo).toMatchObject({ tom: 'neutro', texto: 'Igual' });
  expect(comparar(0)).toMatchObject({ detalhe: 'Nos 2 dias anteriores não houve nenhuma', selo: null });
  expect(resumirPeriodo({ entradasPorDia, periodoAnterior: null })).toMatchObject({
    detalhe: '61 visitantes e 41 entregadores',
    selo: null,
  });
});

it('não arredonda uma diferença pequena para zero', () => {
  const entradasPorDia = [dia('2026-12-25', 1001)];
  expect(resumirPeriodo({ entradasPorDia, periodoAnterior: { entradas: 1000, negadas: 0 } }).selo?.texto).toBe('< 1%');
});

it('compara hoje com o normal até a mesma hora', () => {
  expect(resumirHoje({ entradasDeHoje: 23, normalAteEstaHora: 17 }, AGORA)).toMatchObject({
    detalhe: 'O normal até 14:32 é 17',
    selo: { texto: '6', icone: 'sobe', tom: 'movimento' },
  });
});

it('avisa quantas encomendas estão paradas', () => {
  const pendentes = (...dias: number[]) => resumirPendentes(dias.map((diasParada) => ({ diasParada })));
  expect(pendentes(11, 9, 7, 2)).toMatchObject({
    detalhe: 'Paradas há 7 dias ou mais',
    selo: { texto: '3 paradas', tom: 'atencao' },
  });
  expect(pendentes(7)).toMatchObject({ detalhe: 'Parada há 7 dias ou mais', selo: { texto: '1 parada' } });
  expect(pendentes(2)).toMatchObject({ detalhe: 'Nenhuma há 7 dias ou mais', selo: null });
});

it('deixa a alta de negadas em alerta e a queda como melhora', () => {
  const tons = { sobe: 'alerta', desce: 'melhora' } as const;
  expect([compararNumeros(7, 4, tons).tom, compararNumeros(2, 4, tons).tom]).toEqual(['alerta', 'melhora']);
  const dados = {
    entradasPorDia: [dia('2026-12-26', 1)],
    entradasNegadas: 7,
    negadasDeHoje: { total: 1, ultimaEm: '2026-12-26T11:36' },
    periodoAnterior: { entradas: 10, negadas: 4 },
  };
  expect(resumirNegadas(dados, AGORA).detalhe).toBe('No período anterior foram 4. Hoje, 1');
  expect(resumirNegadas({ ...dados, periodoAnterior: null }, AGORA)).toMatchObject({
    detalhe: '1 hoje, às 11:36',
    selo: null,
  });
  expect(
    resumirNegadas({ ...dados, entradasPorDia: [dia('2026-12-20', 1)], periodoAnterior: { entradas: 1, negadas: 1 } }, AGORA)
      .detalhe,
  ).toBe('No período anterior foi 1');
});
