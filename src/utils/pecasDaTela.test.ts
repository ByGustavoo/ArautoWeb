import { expect, it } from 'vitest';
import { afinarLinha, juntarNaMesmaLinha } from './pecasDaTela';

const area = (esquerda: number, topo: number, direita: number, base: number) => ({ esquerda, topo, direita, base });

it('junta os trechos vizinhos da mesma linha em uma barra só', () => {
  expect(juntarNaMesmaLinha([area(0, 0, 60, 20), area(60, 0, 90, 20), area(94, 2, 120, 22)])).toEqual([area(0, 0, 120, 22)]);
});

it('mantém separadas as linhas diferentes e os trechos distantes', () => {
  const linhas = [area(0, 0, 200, 20), area(0, 20, 120, 40), area(300, 20, 340, 40)];
  expect(juntarNaMesmaLinha(linhas)).toEqual(linhas);
});

it('afina a barra conforme a letra, centralizada na linha', () => {
  expect(afinarLinha(area(0, 0, 100, 30), 25)).toEqual(area(0, 5.25, 100, 24.75));
});

it('não deixa a barra fina demais nem grossa demais', () => {
  const altura = (fonte: number) => {
    const { topo, base } = afinarLinha(area(0, 0, 100, 60), fonte);
    return base - topo;
  };
  expect([altura(8), altura(64)]).toEqual([8, 28]);
});
