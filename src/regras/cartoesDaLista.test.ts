import { describe, expect, it } from 'vitest';
import { escolherFormatoDoCartao } from './cartoesDaLista';

const MONITOR = { largura: 1022, altura: 635 };
const NOTEBOOK = { largura: 760, altura: 635 };

describe('escolherFormatoDoCartao', () => {
  it('põe os campos um embaixo do outro quando há um registro só', () => {
    expect(escolherFormatoDoCartao(MONITOR, 1, 1)).toEqual({ colunas: 1, folgado: true });
  });

  it('usa duas colunas com dois registros', () => {
    expect(escolherFormatoDoCartao(MONITOR, 2, 2)).toEqual({ colunas: 2, folgado: true });
  });

  it('põe os campos numa linha com três ou quatro registros, se a largura der', () => {
    expect(escolherFormatoDoCartao(MONITOR, 3, 3)).toEqual({ colunas: 4, folgado: false });
    expect(escolherFormatoDoCartao(MONITOR, 4, 4)).toEqual({ colunas: 4, folgado: false });
  });

  it('deixa três campos na linha quando a lista é mais estreita', () => {
    expect(escolherFormatoDoCartao(NOTEBOOK, 4, 4)).toEqual({ colunas: 3, folgado: false });
    expect(escolherFormatoDoCartao({ largura: 680, altura: 635 }, 4, 4)).toBeNull();
  });

  it('mantém a linha comum quando há registros para encher a lista', () => {
    expect(escolherFormatoDoCartao(MONITOR, 5, 3)).toBeNull();
    expect(escolherFormatoDoCartao(MONITOR, 30, 12)).toBeNull();
  });

  it('usa duas colunas com um registro numa janela baixa', () => {
    expect(escolherFormatoDoCartao({ largura: 760, altura: 380 }, 1, 1)).toEqual({ colunas: 2, folgado: true });
  });

  it('desconta a hora que fica em cima dos registros numa lista estreita', () => {
    expect(escolherFormatoDoCartao({ largura: 660, altura: 480 }, 2, 2)).toEqual({ colunas: 2, folgado: false });
    expect(escolherFormatoDoCartao({ largura: 600, altura: 480 }, 2, 2)).toBeNull();
  });

  it('não escolhe nada sem registros', () => {
    expect(escolherFormatoDoCartao(MONITOR, 0, 0)).toBeNull();
  });
});
