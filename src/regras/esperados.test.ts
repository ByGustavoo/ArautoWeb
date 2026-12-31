import { expect, it } from 'vitest';
import { ordenarPorNome, precisaDeBusca, procurarEsperados } from './esperados';

const ESPERADOS = [
  { nome: 'Patrícia Lemos', unidade: { bloco: 'C', apartamento: '201' } },
  { nome: 'Érica Nunes', unidade: { bloco: 'A', apartamento: '304' } },
  { nome: 'Fábio Teles', unidade: { casa: '03' } },
  { nome: 'Ana Paula Freitas', unidade: { bloco: 'B', apartamento: '304' } },
];

const nomes = (busca: string) => procurarEsperados(ESPERADOS, busca).map(({ nome }) => nome);

it('oferece a busca a partir de cinco esperados', () => {
  expect([1, 4, 5, 20].map(precisaDeBusca)).toEqual([false, false, true, true]);
});

it('põe os nomes em ordem alfabética, com acento no lugar certo e sem mudar a lista recebida', () => {
  expect(ordenarPorNome(ESPERADOS).map(({ nome }) => nome)).toEqual([
    'Ana Paula Freitas',
    'Érica Nunes',
    'Fábio Teles',
    'Patrícia Lemos',
  ]);
  expect(ESPERADOS[0]?.nome).toBe('Patrícia Lemos');
});

it('mostra todos enquanto nada foi digitado', () => {
  expect(nomes('')).toHaveLength(4);
  expect(nomes('   ')).toHaveLength(4);
});

it('acha pelo começo do nome ou do sobrenome, sem olhar acento', () => {
  expect(nomes('patri')).toEqual(['Patrícia Lemos']);
  expect(nomes('TEL')).toEqual(['Fábio Teles']);
  expect(nomes('erica')).toEqual(['Érica Nunes']);
});

it('aceita um erro de digitação só quando ninguém combina', () => {
  expect(nomes('Patrisia')).toEqual(['Patrícia Lemos']);
  expect(nomes('Zuleica')).toEqual([]);
});

it('acha pela unidade quando a busca tem número', () => {
  expect(nomes('304')).toEqual(['Érica Nunes', 'Ana Paula Freitas']);
  expect(nomes('a 304')).toEqual(['Érica Nunes']);
  expect(nomes('casa 3')).toEqual(['Fábio Teles']);
  expect(nomes('999')).toEqual([]);
});
