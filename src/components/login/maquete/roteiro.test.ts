import { describe, expect, it } from 'vitest';
import {
  DURACAO_DA_VISITA,
  FIM_DO_TRAJETO_NA_RUA,
  INICIO_DO_TRAJETO_NA_RUA,
  MOMENTOS,
  X_DA_CANCELA,
  Y_DA_MOTO_PARADA,
  aberturaDaCancela,
  aberturaPelaResposta,
  camadaDoVeiculo,
  opacidadeNaRua,
  posicaoDaMoto,
  posicaoDoCiclista,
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
      unidadeLiberada: false,
      portaoLiberado: false,
      encomendaVisivel: false,
    });
  });

  it('libera primeiro o apartamento e só depois, com 1 a 2 segundos de espera, o portão', () => {
    const espera = MOMENTOS.portaoLibera - MOMENTOS.unidadeLibera;
    expect(espera).toBeGreaterThanOrEqual(1);
    expect(espera).toBeLessThanOrEqual(2);
    expect(situacaoDaVisita(MOMENTOS.unidadeLibera + 0.1, 3)).toMatchObject({ unidadeLiberada: true, portaoLiberado: false });
    expect(situacaoDaVisita(MOMENTOS.portaoLibera + 0.1, 3)).toMatchObject({
      portaoVisivel: true,
      unidadeLiberada: true,
      portaoLiberado: true,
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

describe('entrega da encomenda', () => {
  it('a moto entra e sai de cena invisível, e fica parada na portaria enquanto o aviso aparece', () => {
    expect(opacidadeNaRua(posicaoDaMoto(0))).toBe(0);
    expect(opacidadeNaRua(posicaoDaMoto(DURACAO_DA_VISITA))).toBe(0);
    expect(posicaoDaMoto(MOMENTOS.motoPara)).toBeCloseTo(Y_DA_MOTO_PARADA);
    expect(posicaoDaMoto(MOMENTOS.motoSai)).toBeCloseTo(Y_DA_MOTO_PARADA);
  });

  it('o aviso da encomenda nunca aparece junto com os avisos da visita', () => {
    for (let instante = 0; instante < DURACAO_DA_VISITA; instante += 0.1) {
      const { encomendaVisivel, portaoVisivel, unidadeVisivel } = situacaoDaVisita(instante, 3);
      expect(encomendaVisivel && (portaoVisivel || unidadeVisivel)).toBe(false);
    }
    expect(situacaoDaVisita(14, 3).encomendaVisivel).toBe(true);
  });
});

it('o ciclista só recomeça a volta depois de sumir no fim da rua', () => {
  expect(opacidadeNaRua(posicaoDoCiclista(16.9))).toBeCloseTo(0);
  expect(opacidadeNaRua(posicaoDoCiclista(17.1))).toBeCloseTo(0);
  expect(opacidadeNaRua(posicaoDoCiclista(4))).toBe(1);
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
    expect(camadaDoVeiculo(15.25, 16.1)).toBe('estacionamento');
  });
});

describe('aberturaDaCancela', () => {
  it('só abre depois da liberação e está aberta quando o carro entra', () => {
    expect(aberturaDaCancela(MOMENTOS.portaoLibera)).toBe(0);
    expect(aberturaDaCancela(MOMENTOS.entra)).toBe(1);
  });
});
