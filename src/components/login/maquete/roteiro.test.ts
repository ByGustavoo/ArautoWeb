import { describe, expect, it } from 'vitest';
import { X_DA_VAGA } from './estacionamento';
import {
  DURACAO_DA_VISITA,
  FIM_DO_TRAJETO_NA_RUA,
  INICIO_DO_TRAJETO_NA_RUA,
  MOMENTOS,
  X_DA_CANCELA,
  aberturaDaCancela,
  aberturaPelaResposta,
  camadaDoVeiculo,
  etapaDaMoto,
  opacidadeNaRua,
  pacoteNoBalcao,
  passoDoEntregador,
  posicaoDoCiclista,
  situacaoDaVisita,
} from './roteiro';

const situacaoEm = (tempo: number) => situacaoDaVisita(tempo, 3, 2);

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
    expect(situacaoEm(3.5)).toEqual({
      indice: 0,
      portaoVisivel: true,
      unidadeVisivel: true,
      unidadeLiberada: false,
      portaoLiberado: false,
      entrega: 0,
      entregaVisivel: false,
      entregaFeita: false,
    });
  });

  it('libera primeiro o apartamento e só depois, com 1 a 2 segundos de espera, o portão', () => {
    const espera = MOMENTOS.portaoLibera - MOMENTOS.unidadeLibera;
    expect(espera).toBeGreaterThanOrEqual(1);
    expect(espera).toBeLessThanOrEqual(2);
    expect(situacaoEm(MOMENTOS.unidadeLibera + 0.1)).toMatchObject({ unidadeLiberada: true, portaoLiberado: false });
    expect(situacaoEm(MOMENTOS.portaoLibera + 0.1)).toMatchObject({
      portaoVisivel: true,
      unidadeLiberada: true,
      portaoLiberado: true,
    });
  });

  it('esconde os dois avisos assim que o carro entra', () => {
    const entrando = situacaoEm(MOMENTOS.avisosSomem);
    expect(entrando.portaoVisivel).toBe(false);
    expect(entrando.unidadeVisivel).toBe(false);
    expect(MOMENTOS.avisosSomem - MOMENTOS.entra).toBeLessThanOrEqual(0.25);
  });

  it('passa para a visita seguinte a cada ciclo e recomeça', () => {
    const indices = [0, 1, 2, 3].map((ciclo) => situacaoEm(ciclo * DURACAO_DA_VISITA + 1).indice);
    expect(indices).toEqual([0, 1, 2, 0]);
  });
});

describe('entrega na portaria', () => {
  const instantes = Array.from({ length: DURACAO_DA_VISITA * 20 }, (_, indice) => indice / 20);

  it('o entregador só anda a pé com a moto parada, e a moto só sai com ele em cima', () => {
    for (const instante of instantes) {
      const aPe = passoDoEntregador(instante) !== null;
      const etapa = etapaDaMoto(instante);
      if (etapa) expect(etapa.comPiloto).toBe(!aPe);
      if (aPe) expect(etapa).toMatchObject({ trecho: 'chegada', parte: 1 });
    }
  });

  it('o pacote só fica no balcão depois que o entregador chega até o porteiro', () => {
    expect(pacoteNoBalcao(MOMENTOS.entregadorChega)).toBe(false);
    expect(pacoteNoBalcao(MOMENTOS.entregadorVolta)).toBe(true);
    expect(passoDoEntregador(MOMENTOS.entregadorChega + 0.1)).toMatchObject({ andando: false, indo: true });
    expect(passoDoEntregador(MOMENTOS.entregadorVolta + 0.1)).toMatchObject({ andando: true, indo: false });
  });

  it('o aviso da entrega aparece com a moto parada e nunca junto com os avisos da visita', () => {
    for (const instante of instantes) {
      const { entregaVisivel, portaoVisivel, unidadeVisivel } = situacaoEm(instante);
      if (!entregaVisivel) continue;
      expect(portaoVisivel || unidadeVisivel).toBe(false);
      expect(etapaDaMoto(instante)).toMatchObject({ trecho: 'chegada', parte: 1 });
    }
    expect(situacaoEm(10)).toMatchObject({ entregaVisivel: true, entregaFeita: false });
    expect(situacaoEm(12)).toMatchObject({ entregaVisivel: true, entregaFeita: true });
  });

  it('alterna a encomenda e a comida a cada ciclo', () => {
    expect([0, 1, 2, 3].map((ciclo) => situacaoEm(ciclo * DURACAO_DA_VISITA + 10).entrega)).toEqual([0, 1, 0, 1]);
  });
});

it('o ciclista entra e sai de cena invisível', () => {
  expect(opacidadeNaRua(posicaoDoCiclista(0))).toBeCloseTo(0);
  expect(opacidadeNaRua(posicaoDoCiclista(DURACAO_DA_VISITA))).toBeCloseTo(0);
  expect(opacidadeNaRua(posicaoDoCiclista(12))).toBe(1);
});

describe('aberturaPelaResposta', () => {
  it('abre a cancela inteira quando o login é aceito', () => {
    expect(aberturaPelaResposta('liberada', 0)).toBe(0);
    expect(aberturaPelaResposta('liberada', 0.5)).toBe(1);
  });

  it('só treme quando a senha é recusada, e volta a ficar fechada', () => {
    const tremores = Array.from({ length: 70 }, (_, centesimo) => aberturaPelaResposta('recusada', centesimo / 100));
    expect(Math.max(...tremores)).toBeGreaterThan(0.04);
    expect(Math.max(...tremores)).toBeLessThan(0.1);
    expect(aberturaPelaResposta('recusada', 0.8)).toBe(0);
  });
});

describe('camadaDoVeiculo', () => {
  it('põe o carro na frente da cancela enquanto alguma parte dele passa por ela', () => {
    expect(camadaDoVeiculo(X_DA_CANCELA + 0.3, 11.5)).toBe('passagem');
    expect(camadaDoVeiculo(X_DA_CANCELA, 11.5)).toBe('passagem');
    expect(camadaDoVeiculo(X_DA_CANCELA - 1, 12.5)).toBe('passagem');
  });

  it('deixa atrás da cancela o carro que já terminou de passar', () => {
    expect(camadaDoVeiculo(X_DA_CANCELA - 1.1, 11.5)).toBe('rua-interna');
    expect(camadaDoVeiculo(16.75, 12.5)).toBe('rua-interna');
  });

  it('separa quem está na rua de fora e quem está nas vagas', () => {
    expect(camadaDoVeiculo(20.2, 11.5)).toBe('rua-externa');
    expect(camadaDoVeiculo(18.2, 14.75)).toBe('estacionamento');
    expect(camadaDoVeiculo(X_DA_VAGA, 16.1)).toBe('estacionamento');
  });
});

describe('aberturaDaCancela', () => {
  it('só abre depois da liberação e está aberta quando o carro entra', () => {
    expect(aberturaDaCancela(MOMENTOS.portaoLibera)).toBe(0);
    expect(aberturaDaCancela(MOMENTOS.entra)).toBe(1);
  });
});
