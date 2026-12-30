import { expect, it } from 'vitest';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import {
  CHEGADA_VAZIA,
  agruparPorDia,
  descreverEncomenda,
  descreverEspera,
  descreverPermanencia,
  descreverVolumes,
  encomendaCombina,
  estaParada,
  listarQuemPodiaRetirar,
  nivelDaEspera,
  retiradaCombina,
  validarChegada,
  validarQuemRetirou,
} from './encomendas';
import { NINGUEM_ESCOLHIDO } from './escolhaDePessoa';

it('considera parada a partir de sete dias', () => {
  expect(estaParada('2026-12-19T23:00', '2026-12-26T01:00')).toBe(true);
  expect(estaParada('2026-12-20T01:00', '2026-12-26T23:00')).toBe(false);
});

it('fica amarela com sete dias de espera e vermelha com quinze', () => {
  expect([0, 6, 7, 14, 15, 40].map(nivelDaEspera)).toEqual([
    'tranquila',
    'tranquila',
    'atencao',
    'atencao',
    'alerta',
    'alerta',
  ]);
});

it('descreve há quanto tempo a encomenda espera', () => {
  expect([0, 1, 11].map(descreverEspera)).toEqual(['hoje', '1 dia', '11 dias']);
});

it('conta os pacotes pelo tipo, ou mostra a descrição ao lado', () => {
  expect(descreverVolumes({ volumes: 2, descricao: 'Caixa' })).toBe('2 caixas');
  expect(descreverVolumes({ volumes: 1, descricao: 'caixas' })).toBe('1 caixa');
  expect(descreverVolumes({ volumes: 3, descricao: null })).toBe('3 pacotes');
  expect(descreverVolumes({ volumes: 1, descricao: 'caixa azul' })).toBe('1 pacote (caixa azul)');
});

it('diz quanto tempo a encomenda ficou na portaria', () => {
  expect([0, 1, 11].map(descreverPermanencia)).toEqual([
    'Menos de 1 dia na portaria',
    '1 dia na portaria',
    '11 dias na portaria',
  ]);
});

it('diz de onde veio a encomenda', () => {
  const duasCaixas = { volumes: 2, descricao: 'caixa' };
  expect(descreverEncomenda({ ...duasCaixas, transportadora: 'Correios' })).toBe('2 caixas dos Correios');
  expect(descreverEncomenda({ ...duasCaixas, transportadora: 'Loja Azul' })).toBe('2 caixas de Loja Azul');
  expect(descreverEncomenda({ ...duasCaixas, transportadora: null })).toBe('2 caixas');
});

it('busca por unidade, nome ou transportadora', () => {
  const encomenda = {
    unidade: { bloco: 'A', apartamento: '306' },
    destinatario: 'Júlio Amaral',
    transportadora: 'Jadlog',
  } as EncomendaPendenteResponseDTO;
  expect(['', 'a306', 'A 306', 'julio', 'jad'].map((texto) => encomendaCombina(encomenda, texto))).toEqual(
    Array(5).fill(true),
  );
  expect(encomendaCombina(encomenda, 'correios')).toBe(false);
});

it('exige unidade e destinatário na chegada, e quem retira na entrega', () => {
  expect(Object.keys(validarChegada({ ...CHEGADA_VAZIA, destinatario: '  ' }))).toEqual(['unidade', 'destinatario']);
  expect(validarChegada({ ...CHEGADA_VAZIA, unidade: { casa: '03' }, destinatario: 'Hugo Sales' })).toEqual({});
  expect(validarQuemRetirou(NINGUEM_ESCOLHIDO)).toBe('Marque quem está retirando.');
  expect(validarQuemRetirou({ ...NINGUEM_ESCOLHIDO, outraPessoa: true })).toBe('Digite o nome de quem está retirando.');
});

it('separa as retiradas por dia', () => {
  const retiradas = ['2026-12-26T13:48', '2026-12-26T09:12', '2026-12-25T10:26', '2026-12-24T19:05'].map(
    (retiradaEm) => ({ retiradaEm }) as RetiradaResponseDTO,
  );
  const dias = agruparPorDia(retiradas, '2026-12-26T14:32');
  expect(dias.map(({ titulo, itens }) => [titulo, itens.length])).toEqual([
    ['Hoje', 2],
    ['Ontem', 1],
    ['Quinta, 24 de dezembro', 1],
  ]);
});

it('marca o morador que retirou, ou acrescenta quem não mora na unidade', () => {
  const moradores = [
    { nome: 'Nilton Barros', telefone: null, titular: true },
    { nome: 'Célia Barros', telefone: null, titular: false },
  ];
  const quem = (retiradaPor: string) =>
    listarQuemPodiaRetirar({ destinatario: 'Célia Barros', retiradaPor }, moradores).map(({ nome, detalhe }) => [
      nome,
      detalhe,
    ]);
  expect(quem('Nilton Barros')).toEqual([
    ['Célia Barros', 'Nome na encomenda'],
    ['Nilton Barros', 'Retirou'],
  ]);
  expect(quem('Sandra Moura')[2]).toEqual(['Sandra Moura', 'Outra pessoa, retirou']);
});

it('busca a retirada também por quem retirou', () => {
  const retirada = {
    unidade: { casa: '08' },
    destinatario: 'Ivo Sampaio',
    transportadora: 'Amazon',
    retiradaPor: 'Teresa Sampaio',
  } as RetiradaResponseDTO;
  expect(['teresa', 'ivo', 'casa 08', 'amazon', ''].every((texto) => retiradaCombina(retirada, texto))).toBe(true);
  expect(retiradaCombina(retirada, 'bruno')).toBe(false);
});
