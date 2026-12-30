import { expect, it } from 'vitest';
import {
  calcularNormalAteEstaHora,
  descreverUltimaNegada,
  periodoAnterior,
  resumirDias,
  resumirHoje,
  resumirNegadas,
  resumirPendentes,
  resumirPeriodo,
} from './indicadores';
import type { NumeroDoDashboard } from './indicadores';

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

const ler = ({ frase: { antes, destaque, depois } }: NumeroDoDashboard) => `${antes}${destaque}${depois}`;

it('mostra quanto as entradas mudaram em relação ao período anterior', () => {
  const entradasPorDia = [dia('2026-12-25', 60, 40), dia('2026-12-26', 1, 1)];
  const comparar = (entradas: number) =>
    resumirPeriodo({ entradasPorDia, periodoAnterior: { entradas, negadas: 0 } }, AGORA);
  expect(comparar(100)).toMatchObject({ valor: 102, frase: { destaque: '2% a mais', tom: 'movimento' } });
  expect(ler(comparar(100))).toBe('2% a mais que nos 2 dias anteriores');
  expect(ler(comparar(204))).toBe('50% a menos que nos 2 dias anteriores');
  expect(ler(comparar(102))).toBe('Igual aos 2 dias anteriores');
  expect(ler(comparar(0))).toBe('Nenhuma nos 2 dias anteriores');
});

it('compara um dia só com o dia anterior', () => {
  const entradasPorDia = [dia('2026-12-20', 30)];
  const comparar = (entradas: number) =>
    ler(resumirPeriodo({ entradasPorDia, periodoAnterior: { entradas, negadas: 0 } }, AGORA));
  expect(comparar(20)).toBe('50% a mais que no dia anterior');
  expect(comparar(30)).toBe('Igual ao dia anterior');
});

it('sem histórico para comparar, diz a média por dia ou quem entrou', () => {
  const dias = [dia('2026-12-24', 30, 10), dia('2026-12-25', 30, 8), dia('2026-12-26', 1)];
  expect(ler(resumirPeriodo({ entradasPorDia: dias, periodoAnterior: null }, AGORA))).toBe('Cerca de 39 por dia');
  expect(ler(resumirPeriodo({ entradasPorDia: [dia('2026-09-28', 1, 4)], periodoAnterior: null }, AGORA))).toBe(
    '1 visitante e 4 entregadores',
  );
});

it('não arredonda uma diferença pequena para zero', () => {
  const entradasPorDia = [dia('2026-12-25', 1001)];
  expect(ler(resumirPeriodo({ entradasPorDia, periodoAnterior: { entradas: 1000, negadas: 0 } }, AGORA))).toBe(
    'Quase igual ao dia anterior',
  );
});

it('compara hoje com o normal até a mesma hora', () => {
  const comparar = (entradasDeHoje: number) => ler(resumirHoje({ entradasDeHoje, normalAteEstaHora: 17 }));
  expect(comparar(23)).toBe('6 a mais que o normal para este horário');
  expect(comparar(12)).toBe('5 a menos que o normal para este horário');
  expect(comparar(17)).toBe('Igual ao normal para este horário');
});

it('avisa quantas encomendas estão paradas', () => {
  const pendentes = (...dias: number[]) => resumirPendentes(dias.map((diasParada) => ({ diasParada })));
  expect(pendentes(11, 9, 7, 2)).toMatchObject({ valor: 4, frase: { destaque: '3 esperam', tom: 'atencao' } });
  expect(ler(pendentes(7))).toBe('1 espera há 7 dias ou mais');
  expect(ler(pendentes(2))).toBe('Nenhuma espera há 7 dias ou mais');
  expect(pendentes()).toMatchObject({ valor: 0, frase: { destaque: 'Tudo entregue', tom: 'melhora' } });
});

it('deixa a alta de negadas em alerta e a queda como melhora', () => {
  const comparar = (negadas: number) =>
    resumirNegadas({
      entradasPorDia: [dia('2026-12-25', 1), dia('2026-12-26', 1)],
      entradasNegadas: 2,
      periodoAnterior: { entradas: 10, negadas },
    });
  expect(comparar(1)).toMatchObject({ valor: 2, frase: { destaque: '1 a mais', tom: 'alerta' } });
  expect(comparar(4)).toMatchObject({ frase: { destaque: '2 a menos', tom: 'melhora' } });
  expect(ler(comparar(4))).toBe('2 a menos que nos 2 dias anteriores');
  expect(ler(comparar(2))).toBe('Igual aos 2 dias anteriores');
});

it('sem histórico para comparar, diz de quanto em quanto tempo houve uma negada', () => {
  const descrever = (dias: number, entradasNegadas: number) =>
    ler(
      resumirNegadas({
        entradasPorDia: Array.from({ length: dias }, () => dia('2026-12-26', 1)),
        entradasNegadas,
        periodoAnterior: null,
      }),
    );
  expect(descrever(90, 15)).toBe('Cerca de 1 a cada 6 dias');
  expect(descrever(90, 70)).toBe('Cerca de 1 por dia');
  expect(descrever(90, 180)).toBe('Cerca de 2 por dia');
  expect(descrever(90, 0)).toBe('Nenhuma no período');
});

it('diz quando foi a última negada', () => {
  const descrever = (dataHora: string) => descreverUltimaNegada({ dataHora }, AGORA);
  expect(descrever('2026-12-26T11:36')).toBe('última, hoje às 11:36');
  expect(descrever('2026-12-25T19:42')).toBe('última, ontem às 19:42');
  expect(descrever('2026-12-12T09:05')).toBe('última, em 12/12 às 09:05');
});
