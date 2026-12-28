import { expect, it } from 'vitest';
import { ehBuscaPorPlaca, nomeCombina, nomeParecido, placaCombina, primeiroNomeParecido } from './buscaDePessoas';

it('acha pelo começo de qualquer parte do nome, sem olhar acento e maiúsculas', () => {
  expect(nomeCombina('Patrícia Lemos', 'patri')).toBe(true);
  expect(nomeCombina('Patrícia Lemos', 'LEM')).toBe(true);
  expect(nomeCombina('Patrícia Lemos', 'pat lem')).toBe(true);
  expect(nomeCombina('Patrícia Lemos', 'tricia')).toBe(false);
  expect(nomeCombina('Patrícia Lemos', '  ')).toBe(false);
});

it('aceita uma letra de diferença, sem trocar a primeira', () => {
  expect(nomeParecido('Mariana Teles', 'Marin')).toBe(true);
  expect(nomeParecido('Marina Telles', 'Marina Teles')).toBe(true);
  expect(nomeParecido('Karina Teles', 'Marin')).toBe(false);
  expect(nomeParecido('Marta Siqueira', 'Marin')).toBe(false);
  expect(nomeParecido('Ana Lima', 'Eva')).toBe(false);
});

it('compara só o primeiro nome quando ninguém combina', () => {
  expect(primeiroNomeParecido('Leandro Pinho', 'Leandro Pires')).toBe(true);
  expect(primeiroNomeParecido('Leandra Pires', 'Leandro Pires')).toBe(true);
  expect(primeiroNomeParecido('Lara Pires', 'Leandro Pires')).toBe(false);
});

it('acha a placa com ou sem hífen, espaço e maiúsculas, e pelo final dela', () => {
  expect(placaCombina('GHT-5031', 'ght5031')).toBe(true);
  expect(placaCombina('GHT-5031', 'GHT 50')).toBe(true);
  expect(placaCombina('GHT-5031', '5031')).toBe(true);
  expect(placaCombina('GHT-5031', 'gh')).toBe(false);
  expect(placaCombina('FHN2B47', 'hn2')).toBe(true);
  expect(placaCombina('FHN2B47', 'hnb')).toBe(false);
  expect(placaCombina(null, 'FHN2B47')).toBe(false);
});

it('entende como placa a busca que tem número', () => {
  expect(ehBuscaPorPlaca('ght-50')).toBe(true);
  expect(ehBuscaPorPlaca('Edson')).toBe(false);
});
