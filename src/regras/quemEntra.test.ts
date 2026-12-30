import { expect, it } from 'vitest';
import { arrumarNomes, separarPorPerfil } from './quemEntra';

const pessoa = (nome: string, perfil: 'PORTEIRO' | 'SINDICO') => ({ id: nome, nome, perfil });

it('separa a portaria do síndico e só mostra grupo com gente', () => {
  const [marcos, helena, paulo] = [pessoa('Marcos', 'PORTEIRO'), pessoa('Helena', 'SINDICO'), pessoa('Paulo', 'SINDICO')];
  expect(separarPorPerfil([helena, marcos])).toEqual([
    { titulo: 'Portaria', pessoas: [marcos] },
    { titulo: 'Síndico', pessoas: [helena] },
  ]);
  expect(separarPorPerfil([helena, paulo]).map(({ titulo }) => titulo)).toEqual(['Síndicos']);
});

it('passa para duas colunas a partir de 6 pessoas', () => {
  expect([4, 5, 6, 12, 13].map(arrumarNomes)).toEqual(['folgada', 'justa', 'colunas', 'colunas', 'cheia']);
});
