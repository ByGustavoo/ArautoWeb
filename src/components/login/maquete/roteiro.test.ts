import { describe, expect, it } from 'vitest';
import {
  DURACAO_DA_VISITA,
  FIM_DO_TRAJETO_NA_RUA,
  INICIO_DO_TRAJETO_NA_RUA,
  MOMENTOS,
  aberturaDaCancela,
  opacidadeNaRua,
  situacaoDaVisita,
} from './roteiro';

describe('opacidadeNaRua', () => {
  it('deixa o carro invisível antes de ele passar da borda da rua', () => {
    expect(opacidadeNaRua(INICIO_DO_TRAJETO_NA_RUA)).toBe(0);
    expect(opacidadeNaRua(FIM_DO_TRAJETO_NA_RUA)).toBe(0);
    expect(opacidadeNaRua(-1)).toBe(0);
    expect(opacidadeNaRua(21)).toBe(0);
  });

  it('mostra o carro inteiro em frente ao portão', () => {
    expect(opacidadeNaRua(11.5)).toBe(1);
  });
});

describe('situacaoDaVisita', () => {
  it('mostra os avisos enquanto o porteiro confere', () => {
    expect(situacaoDaVisita(3.5, 3)).toEqual({
      indice: 0,
      portaoVisivel: true,
      unidadeVisivel: true,
      liberada: false,
    });
  });

  it('esconde os dois avisos assim que o carro entra', () => {
    const entrando = situacaoDaVisita(MOMENTOS.avisosSomem, 3);
    expect(entrando.portaoVisivel).toBe(false);
    expect(entrando.unidadeVisivel).toBe(false);
    expect(MOMENTOS.avisosSomem - MOMENTOS.entra).toBeLessThanOrEqual(0.25);
  });

  it('passa para a visita seguinte a cada ciclo e recomeça', () => {
    const indices = [0, 1, 2, 3].map((ciclo) => situacaoDaVisita(ciclo * DURACAO_DA_VISITA + 1, 3).indice);
    expect(indices).toEqual([0, 1, 2, 0]);
  });
});

describe('aberturaDaCancela', () => {
  it('só abre depois da liberação e está aberta quando o carro entra', () => {
    expect(aberturaDaCancela(MOMENTOS.liberada)).toBe(0);
    expect(aberturaDaCancela(MOMENTOS.entra)).toBe(1);
  });
});
