import { describe, expect, it } from 'vitest';
import { UNIDADES } from '@/mocks/unidades';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import {
  acharVizinha,
  agruparPorAndar,
  contarColunas,
  listarOpcoesDeBloco,
  unidadesDoBloco,
} from './escolhaDeApartamento';

const criar = (unidade: Unidade): UnidadeResponseDTO => ({ unidade, ramal: '', moradores: [], veiculos: [], vagas: [] });

const predio = (andares: number, porAndar: number) =>
  Array.from({ length: andares * porAndar }, (_, indice) =>
    criar({
      bloco: 'A',
      apartamento: String((Math.floor(indice / porAndar) + 1) * 100 + (indice % porAndar) + 1),
    }),
  );

const casas = (total: number) =>
  Array.from({ length: total }, (_, indice) => criar({ casa: String(indice + 1).padStart(2, '0') }));

const rotulos = (unidades: UnidadeResponseDTO[]) => agruparPorAndar(unidades).map(({ rotulo }) => rotulo);

describe('blocos', () => {
  it('lista os blocos em ordem e deixa as casas no fim', () => {
    expect(listarOpcoesDeBloco(UNIDADES).map(({ rotulo }) => rotulo)).toEqual(['Bloco A', 'Bloco B', 'Bloco C', 'Casas']);
    expect(listarOpcoesDeBloco(predio(2, 4))).toEqual([{ valor: 'A', rotulo: 'Bloco A' }]);
  });

  it('separa as unidades de cada bloco', () => {
    expect(unidadesDoBloco(UNIDADES, 'B')).toHaveLength(42);
    expect(unidadesDoBloco(UNIDADES, 'CASAS')).toHaveLength(12);
  });
});

describe('andares', () => {
  it('mostra tudo de uma vez quando cabe', () => {
    expect(rotulos(unidadesDoBloco(UNIDADES, 'B'))).toEqual(['']);
    expect(rotulos(casas(42))).toEqual(['']);
  });

  it('separa o prédio alto em grupos de andares, sem perder nenhum apartamento', () => {
    expect(rotulos(predio(15, 6))).toEqual(['Andares 1 a 5', 'Andares 6 a 10', 'Andares 11 a 15']);
    expect(rotulos(predio(11, 6)).at(-1)).toBe('Andar 11');
    expect(agruparPorAndar(predio(15, 6)).flatMap(({ unidades }) => unidades)).toHaveLength(90);
  });

  it('põe menos andares por grupo quando cada andar ocupa mais de uma linha', () => {
    expect(rotulos(predio(9, 12))).toEqual(['Andares 1 a 3', 'Andares 4 a 6', 'Andares 7 a 9']);
  });

  it('separa pelo número quando não há andares', () => {
    expect(rotulos(casas(60))).toEqual(['Casas 1 a 42', 'Casas 43 a 60']);
  });

  it('usa uma linha por andar', () => {
    expect(contarColunas(predio(7, 4))).toBe(4);
    expect(contarColunas(predio(7, 6))).toBe(6);
    expect(contarColunas(predio(7, 2))).toBe(6);
    expect(contarColunas(casas(12))).toBe(4);
  });
});

it('anda pelos botões com as setas sem sair da lista', () => {
  expect(acharVizinha('ArrowRight', 0, 42, 6)).toBe(1);
  expect(acharVizinha('ArrowDown', 0, 42, 6)).toBe(6);
  expect(acharVizinha('ArrowUp', 3, 42, 6)).toBe(3);
  expect(acharVizinha('ArrowRight', 41, 42, 6)).toBe(41);
  expect(acharVizinha('a', 0, 42, 6)).toBeNull();
});
