import { expect, it } from 'vitest';
import { lerDiaDoEndereco, limitarDia, moverPeloTeclado, mudarMes, semanasDoMes } from './calendario';

it('monta as semanas começando no domingo', () => {
  const dezembro = semanasDoMes('2026-12');
  expect(dezembro).toHaveLength(5);
  expect(dezembro[0]).toEqual([null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']);
  expect(dezembro[4]?.slice(4)).toEqual(['2026-12-31', null, null]);
  expect(semanasDoMes('2024-02').flat().filter(Boolean)).toHaveLength(29);
});

it('troca de mês sem inventar dia', () => {
  expect(mudarMes('2026-12-31', -1)).toBe('2026-11-30');
  expect(mudarMes('2026-12-26', 1)).toBe('2027-01-26');
  expect(mudarMes('2026-01-31', 1)).toBe('2026-02-28');
});

it('anda pelo teclado e respeita os limites', () => {
  expect(moverPeloTeclado('2026-12-24', 'ArrowUp')).toBe('2026-12-17');
  expect(moverPeloTeclado('2026-12-24', 'Home')).toBe('2026-12-20');
  expect(moverPeloTeclado('2026-12-24', 'End')).toBe('2026-12-26');
  expect(moverPeloTeclado('2026-12-24', 'PageUp')).toBe('2026-11-24');
  expect(moverPeloTeclado('2026-12-24', 'a')).toBeNull();
  expect(limitarDia('2026-11-24', '2026-11-27', '2026-12-26')).toBe('2026-11-27');
  expect(limitarDia('2026-12-30', '2026-11-27', '2026-12-26')).toBe('2026-12-26');
});

it('ignora no endereço um dia que não existe ou que ainda não chegou', () => {
  const hoje = '2026-12-26';
  expect(lerDiaDoEndereco('2026-12-20', hoje)).toBe('2026-12-20');
  for (const pedido of [null, '', 'ontem', '2026-12-27', '2026-02-31', '2026-00-10']) {
    expect(lerDiaDoEndereco(pedido, hoje)).toBe(hoje);
  }
});
