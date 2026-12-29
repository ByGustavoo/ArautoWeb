import { expect, it } from 'vitest';
import { navegacaoDoPerfil } from './navegacao';

const rotulos = (perfil: 'PORTEIRO' | 'SINDICO') =>
  navegacaoDoPerfil(perfil).flatMap(({ itens }) => itens.map(({ rotulo }) => rotulo));

it('mostra ao porteiro só o que ele pode abrir', () => {
  expect(rotulos('PORTEIRO')).toEqual([
    'Portaria',
    'Entradas',
    'Encomendas',
    'Autorizações e bloqueios',
    'Passagem de turno',
    'Unidades e moradores',
  ]);
});

it('mostra tudo ao síndico, menos a importação, que espera a Etapa 3', () => {
  expect(rotulos('SINDICO')).toHaveLength(11);
  expect(rotulos('SINDICO')).not.toContain('Importar planilha');
});
