import { expect, it } from 'vitest';
import {
  alturaDeOndeSai,
  contarDias,
  contarPorDia,
  contarPorUnidade,
  descreverDatasComAno,
  descreverContagem,
  descreverPeriodo,
  escreverPeriodo,
  estaNoPeriodo,
  lerPeriodo,
  linhasDaEscala,
  marcarDia,
  periodoAteHoje,
  posicoesComData,
} from './movimentoNoPeriodo';

const HOJE = '2026-12-26T14:32';
const ler = (endereco: string) => descreverPeriodo(lerPeriodo(new URLSearchParams(endereco), HOJE), HOJE);

it('lê o período do endereço e cai no padrão quando ele não existe', () => {
  expect(['periodo=7', 'periodo=90', 'periodo=15', ''].map(ler)).toEqual([
    'nos últimos 7 dias',
    'nos últimos 90 dias',
    'nos últimos 30 dias',
    'nos últimos 30 dias',
  ]);
  expect(ler('de=2026-12-10&ate=2026-12-18')).toBe('de 10/12 a 18/12');
  expect(ler('de=2026-12-10&ate=2026-12-10')).toBe('em 10/12');
  expect(ler('de=2026-12-20&ate=2026-12-26')).toBe('nos últimos 7 dias');
});

it('recusa datas invertidas, inexistentes, futuras ou antes do histórico', () => {
  const recusadas = [
    'de=2026-12-18&ate=2026-12-10',
    'de=2026-11-31&ate=2026-12-10',
    'de=2026-12-20&ate=2026-12-27',
    'de=2026-09-27&ate=2026-12-10',
    'de=2026-12-10',
    'de=abc&ate=2026-12-10',
  ];
  expect(recusadas.map(ler)).toEqual(recusadas.map(() => 'nos últimos 30 dias'));
  expect(ler('de=2026-09-28&ate=2026-09-30')).toBe('de 28/09 a 30/09');
});

it('escreve no endereço o mesmo período que lê', () => {
  const periodos = [
    periodoAteHoje(7, HOJE),
    periodoAteHoje(30, HOJE),
    { inicio: '2026-12-10', fim: '2026-12-18' },
  ];
  expect(periodos.map((periodo) => escreverPeriodo(periodo, HOJE))).toEqual([
    { periodo: '7' },
    {},
    { de: '2026-12-10', ate: '2026-12-18' },
  ]);
  periodos.forEach((periodo) => {
    expect(lerPeriodo(new URLSearchParams(escreverPeriodo(periodo, HOJE)), HOJE)).toEqual(periodo);
  });
});

it('marca o início e o fim em dois cliques, em qualquer ordem', () => {
  const primeiro = marcarDia({ inicio: '2026-11-27', fim: '2026-12-26' }, '2026-12-18');
  expect(primeiro).toEqual({ inicio: '2026-12-18', fim: null });
  expect(marcarDia(primeiro, '2026-12-10')).toEqual({ inicio: '2026-12-10', fim: '2026-12-18' });
  expect(marcarDia(primeiro, '2026-12-20')).toEqual({ inicio: '2026-12-18', fim: '2026-12-20' });
  expect(marcarDia(primeiro, '2026-12-18')).toEqual({ inicio: '2026-12-18', fim: '2026-12-18' });
  expect(contarDias({ inicio: '2026-12-10', fim: '2026-12-18' })).toBe('9 dias');
  expect(contarDias({ inicio: '2026-12-18', fim: '2026-12-18' })).toBe('1 dia');
});

it('escreve as datas com o ano, repetindo só quando ele muda', () => {
  expect(descreverDatasComAno({ inicio: '2026-11-27', fim: '2026-12-26' })).toBe('27/11 a 26/12/2026');
  expect(descreverDatasComAno({ inicio: '2026-12-15', fim: '2026-12-15' })).toBe('15/12/2026');
  expect(descreverDatasComAno({ inicio: '2026-12-20', fim: '2027-01-05' })).toBe('20/12/2026 a 05/01/2027');
});

it('escreve as entradas de um dia', () => {
  expect(descreverContagem('Terça, 15 de dezembro', { visitantes: 24, entregadores: 13 })).toBe(
    'Terça, 15 de dezembro: 24 visitantes e 13 entregadores, 37 no total',
  );
  expect(descreverContagem('Terça, 15 de dezembro', { visitantes: 1, entregadores: 1 })).toContain(
    '1 visitante e 1 entregador',
  );
});

it('conta o dia de hoje dentro do período', () => {
  const periodo = periodoAteHoje(30, '2026-12-26');
  expect(periodo).toEqual({ inicio: '2026-11-27', fim: '2026-12-26' });
  expect(estaNoPeriodo('2026-11-27T00:00', periodo)).toBe(true);
  expect(estaNoPeriodo('2026-12-26T23:59', periodo)).toBe(true);
  expect(estaNoPeriodo('2026-11-26T23:59', periodo)).toBe(false);
});

it('separa visitantes e entregadores por dia e mantém o dia sem movimento', () => {
  const entradas = [
    { dataHora: '2026-12-24T08:00', tipo: 'VISITANTE' as const },
    { dataHora: '2026-12-24T09:00', tipo: 'ENTREGADOR' as const },
    { dataHora: '2026-12-26T09:00', tipo: 'VISITANTE' as const },
    { dataHora: '2026-12-20T09:00', tipo: 'VISITANTE' as const },
  ];
  expect(contarPorDia(entradas, { inicio: '2026-12-24', fim: '2026-12-26' })).toEqual([
    { dia: '2026-12-24', visitantes: 1, entregadores: 1 },
    { dia: '2026-12-25', visitantes: 0, entregadores: 0 },
    { dia: '2026-12-26', visitantes: 1, entregadores: 0 },
  ]);
});

it('ordena as unidades pelo total e desempata pela ordem do condomínio', () => {
  const casa = { casa: '08' };
  const a102 = { bloco: 'A', apartamento: '102' };
  const b304 = { bloco: 'B', apartamento: '304' };
  const itens = [casa, b304, a102, b304, null].map((unidade) => ({ unidade }));
  expect(contarPorUnidade(itens)).toEqual([
    { unidade: b304, total: 2 },
    { unidade: a102, total: 1 },
    { unidade: casa, total: 1 },
  ]);
});

it('escolhe as linhas do gráfico com números redondos', () => {
  expect(linhasDaEscala(56)).toEqual([25, 50, 75]);
  expect(linhasDaEscala(74)).toEqual([25, 50, 75, 100]);
  expect(linhasDaEscala(0)).toEqual([1, 2, 3, 4]);
  expect(linhasDaEscala(9)).toEqual([5, 10]);
  expect(linhasDaEscala(430)).toEqual([200, 400, 600]);
});

it('faz cada barra sair da altura que o gráfico tinha naquele ponto', () => {
  expect([0, 1, 2].map((posicao) => alturaDeOndeSai([], posicao, 3))).toEqual([0, 0, 0]);
  expect([0, 1, 2, 3, 4].map((posicao) => alturaDeOndeSai([0.2, 0.6, 0.4], posicao, 5))).toEqual([
    0.2,
    expect.closeTo(0.4),
    0.6,
    0.5,
    0.4,
  ]);
  expect([0, 1].map((posicao) => alturaDeOndeSai([0.2, 0.6, 0.4], posicao, 2))).toEqual([0.2, 0.4]);
  expect(alturaDeOndeSai([0.2, 0.6], 0, 1)).toBe(0.6);
});

it('espalha as datas embaixo do gráfico sem encostar na última', () => {
  expect(posicoesComData(7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  expect(posicoesComData(30)).toEqual([0, 5, 10, 15, 20, 25, 29]);
  expect(posicoesComData(90)).toEqual([0, 15, 30, 45, 60, 75, 89]);
  expect(posicoesComData(1)).toEqual([0]);
});
