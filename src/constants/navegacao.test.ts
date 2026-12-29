import { expect, it } from 'vitest';
import { caminhos } from '@/routes/caminhos';
import { navegacaoDoPerfil, nomeDaTela } from './navegacao';

const rotulos = (perfil: 'PORTEIRO' | 'SINDICO') =>
  navegacaoDoPerfil(perfil).flatMap(({ itens }) => itens.map(({ rotulo }) => rotulo));

it('mostra ao porteiro só o que ele pode abrir', () => {
  expect(rotulos('PORTEIRO')).toEqual([
    'Portaria',
    'Entradas',
    'Encomendas',
    'Passagem de turno',
    'Autorizações e bloqueios',
    'Unidades e moradores',
  ]);
});

it('põe o nome mais curto antes do mais longo em cada parte do menu', () => {
  const partes = navegacaoDoPerfil('SINDICO').map(({ itens }) => itens.map(({ rotulo }) => rotulo.length));
  expect(partes).toEqual(partes.map((tamanhos) => [...tamanhos].sort((a, b) => a - b)));
});

it('mostra tudo ao síndico, menos a importação, que espera a Etapa 3', () => {
  expect(rotulos('SINDICO')).toHaveLength(11);
  expect(rotulos('SINDICO')).not.toContain('Importar planilha');
});

it('sabe o nome de toda tela que abre dentro do sistema', () => {
  const semNome = Object.values(caminhos).filter(
    (caminho) => !caminho.startsWith(caminhos.login) && nomeDaTela(caminho) === 'pedida',
  );
  expect(semNome).toEqual([]);
});

it('não confunde a tela da unidade com a lista, nem a consulta com a Portaria', () => {
  expect(nomeDaTela('/unidades')).toBe('Unidades e moradores');
  expect(nomeDaTela('/unidades/A-101')).toBe('Unidade');
  expect(nomeDaTela('/portaria/consulta')).toBe('Consulta');
  expect(nomeDaTela('/encomendas/')).toBe('Encomendas');
});
