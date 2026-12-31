import { expect, it } from 'vitest';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import {
  CHEGADA_VAZIA,
  agruparPorDia,
  agruparPorEspera,
  descreverEncomenda,
  descreverEspera,
  descreverMaisAntiga,
  descreverPermanencia,
  descreverQuemRetirou,
  descreverSituacaoNaPortaria,
  descreverVolumes,
  encomendaCombina,
  estaParada,
  nivelDaEspera,
  resumirPendentes,
  resumirRetiradas,
  retiradaCombina,
  retiradaNoFiltro,
  tipoDoVolume,
  tomDaEspera,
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
    'Menos de 1 dia',
    '1 dia',
    '11 dias',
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
    ['Quinta, 24/12', 1],
  ]);
});

it('diz se quem retirou mora na unidade', () => {
  const moradores = [
    { nome: 'Nilton Barros', telefone: null, titular: true },
    { nome: 'Célia Barros', telefone: null, titular: false },
  ];
  const quem = (retiradaPor: string) => descreverQuemRetirou({ destinatario: 'Célia Barros', retiradaPor }, moradores);
  expect(['Célia Barros', 'Nilton Barros', 'Sandra Moura'].map(quem)).toEqual([
    'Nome na encomenda',
    'Mora na unidade',
    'Outra pessoa',
  ]);
});

it('separa as pendentes em paradas, últimos dias e hoje, sem grupo vazio', () => {
  const comDias = (dias: number[]) => agruparPorEspera(dias.map((diasParada) => ({ diasParada })));
  expect(comDias([11, 7, 6, 1, 0]).map(({ titulo, itens }) => [titulo, itens.length])).toEqual([
    ['Paradas', 2],
    ['Últimos dias', 2],
    ['Hoje', 1],
  ]);
  expect(comDias([0]).map(({ grupo }) => grupo)).toEqual(['HOJE']);
});

it('dá a cor e a frase pelo tempo na portaria', () => {
  expect([0, 1, 6, 7, 14, 15].map(tomDaEspera)).toEqual(['hoje', 'recente', 'recente', 'parada', 'parada', 'atrasada']);
  expect([0, 1, 6, 7].map(descreverSituacaoNaPortaria)).toEqual([
    'Chegou hoje',
    'Há 1 dia na portaria',
    'Há 6 dias na portaria',
    'Parada há 7 dias',
  ]);
});

it('avisa qual encomenda aparece antes da escolha', () => {
  const pendentes = [
    { id: 1, diasParada: 11 },
    { id: 2, diasParada: 1 },
    { id: 3, diasParada: 0 },
  ];
  expect(pendentes.map((encomenda) => descreverMaisAntiga(encomenda, pendentes))).toEqual([
    'A que espera há mais tempo: 11 dias',
    'A mais antiga da lista: 1 dia',
    'A mais antiga da lista: chegou hoje',
  ]);
});

it('resume as encomendas para retirar', () => {
  const resumo = (dias: number[]) => resumirPendentes(dias.map((diasParada) => ({ diasParada })));
  expect([[], [0], [9], [9, 0], [9, 8, 0]].map(resumo)).toEqual([
    'Nenhuma encomenda para retirar',
    '1 para retirar',
    '1 para retirar, parada há 7 dias ou mais',
    '2 para retirar, 1 delas parada há 7 dias ou mais',
    '3 para retirar, 2 delas paradas há 7 dias ou mais',
  ]);
});

it('filtra e resume as retiradas pelo dia', () => {
  const agora = '2026-12-26T14:32';
  const em = (...dias: string[]) => dias.map((dia) => ({ retiradaEm: `2026-${dia}T10:00` }));
  const [hoje, ontem, antes] = em('12-26', '12-25', '12-24');
  const filtros = ['TODAS', 'HOJE', 'ONTEM', 'ANTERIORES'] as const;
  expect([hoje, ontem, antes].map((retirada) => filtros.filter((filtro) => retiradaNoFiltro(retirada!, filtro, agora)))).toEqual([
    ['TODAS', 'HOJE'],
    ['TODAS', 'ONTEM'],
    ['TODAS', 'ANTERIORES'],
  ]);
  expect([[], em('12-26'), em('12-25'), em('12-26', '12-24')].map((lista) => resumirRetiradas(lista, agora))).toEqual([
    'Nenhuma retirada ainda',
    '1 retirada hoje',
    '1 retirada desde 25/12',
    '2 retiradas desde 24/12, 1 delas hoje',
  ]);
});

it('reconhece o tipo do volume', () => {
  expect(['Caixa', 'sacolas', ' envelope ', 'rolo', null].map(tipoDoVolume)).toEqual([
    'caixa',
    'sacola',
    'envelope',
    null,
    null,
  ]);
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
