import { describe, expect, it } from 'vitest';
import type { MoradorResponseDTO, UnidadeResponseDTO } from '@/types/dto/consulta';
import {
  avisarVagasRepetidas,
  descreverVagas,
  guardarMorador,
  precisaDeNovoTitular,
  preencherVeiculo,
  prepararMorador,
  prepararUnidadeEditada,
  prepararVeiculo,
  removerMorador,
  separarVagas,
  validarMorador,
  validarRamal,
  validarVeiculo,
} from './moradia';

const pessoa = (nome: string, titular = false): MoradorResponseDTO => ({ nome, telefone: null, titular });
const FAMILIA = [pessoa('Renata Dias', true), pessoa('Pedro Dias'), pessoa('Alice Dias')];
const B304 = { bloco: 'B', apartamento: '304' };
const A101 = { bloco: 'A', apartamento: '101' };
const UNIDADES: UnidadeResponseDTO[] = [
  { unidade: B304, ramal: '2304', moradores: FAMILIA, vagas: ['47', '48'], veiculos: [{ placa: 'QNX3C58', modelo: 'Honda HR-V', cor: 'prata' }] },
  { unidade: A101, ramal: '1101', moradores: [], vagas: ['101'], veiculos: [{ placa: 'GHT-5031', modelo: 'Fiat Argo', cor: 'branco' }] },
];
const BLOQUEIOS = [{ id: 1, nome: null, placa: 'KLM-9012', motivo: 'Briga', bloqueadoPor: 'Helena Prado', data: '2026-12-01', bloqueadoEm: '2026-12-01T10:05' }];
const titulares = (moradores: MoradorResponseDTO[]) => moradores.filter(({ titular }) => titular).map(({ nome }) => nome);

describe('vagas', () => {
  it('separa o que foi digitado e tira as repetidas', () => {
    expect(separarVagas('47, 48')).toEqual(['47', '48']);
    expect(separarVagas('47 e 48; 47')).toEqual(['47', '48']);
    expect(separarVagas('12 13')).toEqual(['12', '13']);
    expect(separarVagas(' , ')).toEqual([]);
  });

  it('descreve as vagas', () => {
    expect(descreverVagas(['47', '48'])).toBe('Vagas 47 e 48');
    expect(descreverVagas(['12'])).toBe('Vaga 12');
    expect(descreverVagas(['Garagem da casa'])).toBe('Garagem da casa');
    expect(descreverVagas([])).toBe('');
  });

  it('avisa quando a vaga é de outra unidade, sem contar a própria', () => {
    expect(avisarVagasRepetidas(['47', '101'], UNIDADES, B304)).toBe('A vaga 101 também é da A — 101.');
    expect(avisarVagasRepetidas(['47'], UNIDADES)).toBe('A vaga 47 também é da B — 304.');
    expect(avisarVagasRepetidas(['47', '48'], UNIDADES, B304)).toBeNull();
  });
});

describe('titular', () => {
  it('fica sempre um só, no começo da lista', () => {
    const nova = guardarMorador(FAMILIA, { nomeAtual: null, nome: 'Lucas Dias', telefone: null, titular: true });
    expect(titulares(nova)).toEqual(['Lucas Dias']);
    expect(nova[0]?.nome).toBe('Lucas Dias');
    const trocada = guardarMorador(FAMILIA, { nomeAtual: 'Pedro Dias', nome: 'Pedro Dias', telefone: null, titular: true });
    expect(titulares(trocada)).toEqual(['Pedro Dias']);
    expect(trocada).toHaveLength(3);
  });

  it('a primeira pessoa é titular, e o titular editado continua sendo', () => {
    expect(titulares(guardarMorador([], { nomeAtual: null, nome: 'Bia Reis', telefone: null, titular: false }))).toEqual(['Bia Reis']);
    const editada = guardarMorador(FAMILIA, { nomeAtual: 'Renata Dias', nome: 'Renata Dias Lima', telefone: null, titular: false });
    expect(titulares(editada)).toEqual(['Renata Dias Lima']);
  });

  it('ao sair com outros moradores, alguém assume', () => {
    expect(precisaDeNovoTitular(FAMILIA, 'Renata Dias')).toBe(true);
    expect(precisaDeNovoTitular(FAMILIA, 'Pedro Dias')).toBe(false);
    expect(precisaDeNovoTitular([pessoa('Renata Dias', true)], 'Renata Dias')).toBe(false);
    expect(titulares(removerMorador(FAMILIA, 'Renata Dias', 'Alice Dias'))).toEqual(['Alice Dias']);
    expect(titulares(removerMorador(FAMILIA, 'Pedro Dias', null))).toEqual(['Renata Dias']);
  });
});

describe('formulário de morador', () => {
  it('cobra o nome completo, recusa repetido e confere o telefone', () => {
    expect(validarMorador({ nome: '  ', telefone: '', titular: false }, FAMILIA, null)).toEqual({ nome: 'Digite o nome completo.' });
    expect(validarMorador({ nome: 'pedro dias', telefone: '119', titular: false }, FAMILIA, null)).toEqual({
      nome: 'Já mora aqui.',
      telefone: 'Confira o DDD e o número.',
    });
    expect(validarMorador({ nome: 'Pedro Dias', telefone: '', titular: false }, FAMILIA, 'Pedro Dias')).toEqual({});
  });

  it('arruma o nome e o telefone antes de guardar', () => {
    expect(prepararMorador({ nome: ' lucas dias ', telefone: '11900005518', titular: false }, null)).toEqual({
      nomeAtual: null,
      nome: 'Lucas Dias',
      telefone: '(11) 90000-5518',
      titular: false,
    });
  });
});

describe('formulário de veículo', () => {
  const validar = (placa: string, atual: string | null = null) =>
    validarVeiculo({ placa, modelo: 'Fiat Pulse', cor: 'Cinza' }, atual, B304, UNIDADES, BLOQUEIOS).placa;

  it('confere a placa', () => {
    expect(validar('')).toBe('Digite a placa.');
    expect(validar('SGT2')).toBe('Use ABC-1234 ou ABC1D23.');
    expect(validar('klm9012')).toBe('Está bloqueada.');
    expect(validar('GHT5031')).toBe('Já é da A — 101.');
    expect(validar('QNX3C58')).toBe('Já está nesta unidade.');
    expect(validar('QNX3C58', 'QNX3C58')).toBeUndefined();
    expect(validar('SGT2H45')).toBeUndefined();
  });

  it('cobra o modelo e a cor', () => {
    expect(validarVeiculo({ placa: 'SGT2H45', modelo: ' ', cor: '' }, null, B304, UNIDADES, [])).toEqual({
      modelo: 'Digite o modelo.',
      cor: 'Escolha a cor.',
    });
  });

  it('prepara e preenche de volta', () => {
    expect(prepararVeiculo({ placa: 'ght5031', modelo: ' Fiat  Pulse ', cor: 'Cinza' }, null)).toEqual({
      placaAtual: null,
      placa: 'GHT-5031',
      modelo: 'Fiat Pulse',
      cor: 'cinza',
    });
    expect(preencherVeiculo({ placa: 'QNX3C58', modelo: 'Honda HR-V', cor: 'prata' }).cor).toBe('Prata');
  });
});

it('o ramal é obrigatório e não se repete', () => {
  expect(validarRamal('', B304, UNIDADES)).toBe('Digite o ramal.');
  expect(validarRamal('1101', B304, UNIDADES)).toBe('Já é da A — 101.');
  expect(validarRamal('2304', B304, UNIDADES)).toBeNull();
  expect(prepararUnidadeEditada('2305', '47, 50')).toEqual({ ramal: '2305', vagas: ['47', '50'] });
});
