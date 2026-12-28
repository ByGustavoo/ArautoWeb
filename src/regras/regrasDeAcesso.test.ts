import { expect, it } from 'vitest';
import { AUTORIZACOES } from '@/mocks/autorizacoes';
import { BLOQUEIOS } from '@/mocks/bloqueios';
import type { ValidadeAutorizacao } from '@/types/dto/portaria';
import {
  BLOQUEIO_VAZIO,
  autorizacaoVazia,
  autorizacoesAtingidas,
  avisarAutorizacoes,
  descreverSituacao,
  filtrarRegras,
  mesmosDados,
  montarAutorizacao,
  montarBloqueio,
  ordenarRegras,
  preencherAutorizacao,
  proximoDia,
  resumirAutorizacao,
  resumirMudanca,
  validarAutorizacao,
  validarBloqueio,
} from './regrasDeAcesso';

const HOJE = '2026-12-26';
const BLOQUEADOS = BLOQUEIOS.map((bloqueio) => ({ ...bloqueio, ultimaTentativa: null }));
const REGRAS = ordenarRegras(BLOQUEADOS, [...AUTORIZACOES], HOJE);
const casa08 = { casa: '08' };

const nomes = (...filtro: [Parameters<typeof filtrarRegras>[1], string?]) =>
  filtrarRegras(REGRAS, filtro[0], HOJE, filtro[1]).map((regra) =>
    regra.tipo === 'BLOQUEIO' ? regra.bloqueio.nome : regra.autorizacao.nome,
  );
const achar = (nome: string) => {
  const achada = AUTORIZACOES.find((autorizacao) => autorizacao.nome === nome);
  if (!achada) throw new Error(nome);
  return achada;
};

it('tem as 13 regras combinadas, com os bloqueados primeiro', () => {
  expect((['TODOS', 'VALEM_HOJE', 'PROXIMOS', 'BLOQUEADOS'] as const).map((filtro) => nomes(filtro).length)).toEqual([13, 6, 3, 4]);
  expect(nomes('TODOS').slice(0, 5)).toEqual(['Edson Falcão', 'Rogério Tavares', null, 'Nilton Barreto', 'Patrícia Lemos']);
  expect(nomes('VALEM_HOJE').slice(-2)).toEqual(['Rafael Nogueira', 'Sônia Batista']);
  expect(nomes('PROXIMOS')).toEqual(['Fábio Antunes', 'Cleide Rocha', 'Gilda Moura']);
});

it('busca por nome, placa ou unidade', () => {
  expect(nomes('TODOS', 'otavio')).toEqual(['Otávio Reis']);
  expect(nomes('TODOS', 'kzp 4410')).toEqual([null]);
  expect(nomes('TODOS', 'casa 8')).toEqual(['Otávio Reis']);
  expect(nomes('BLOQUEADOS', 'otavio')).toEqual([]);
});

it('diz a situação de cada autorização', () => {
  const situacao = (nome: string) => descreverSituacao(achar(nome), HOJE);
  expect(['Patrícia Lemos', 'Rafael Nogueira', 'Cleide Rocha', 'Fábio Antunes', 'Gilda Moura'].map(situacao)).toEqual([
    'Vale hoje',
    'Entrou às 14:21',
    'Próxima: 28/12',
    'Começa amanhã',
    'Começa em 02/01',
  ]);
  expect(proximoDia({ tipo: 'PERIODO', inicio: '2026-12-01', fim: '2026-12-25' }, HOJE)).toBeNull();
});

it('resume em uma frase quando a pessoa poderá entrar', () => {
  const frase = (validade: ValidadeAutorizacao) =>
    resumirAutorizacao({ nome: 'Sandra Freitas', unidade: casa08, validade }, HOJE).replace(/^.*entrar (.*), na Casa\u00a008\.$/, '$1');
  const dias = (...lista: number[]) => frase({ tipo: 'DIAS_DA_SEMANA', dias: lista });
  expect(dias(2, 4)).toBe('toda terça e quinta');
  expect(dias(0, 2, 6)).toBe('toda terça, todo sábado e domingo');
  expect(dias(0, 6)).toBe('todo sábado e domingo');
  expect(dias(0, 1, 2, 3, 4, 5, 6)).toBe('todos os dias');
  expect(frase({ tipo: 'UM_DIA', dia: HOJE })).toBe('só hoje');
  expect(frase({ tipo: 'UM_DIA', dia: '2026-12-27' })).toBe('amanhã, 27/12');
  expect(frase({ tipo: 'PERIODO', inicio: '2026-12-24', fim: '2026-12-30' })).toBe('de 24 a 30/12');
});

it('conta o que mudou na edição', () => {
  const otavio = achar('Otávio Reis');
  const formulario = preencherAutorizacao(otavio, HOJE);
  const iguais = montarAutorizacao(formulario);
  expect(iguais && mesmosDados(otavio, iguais)).toBe(true);
  const novos = montarAutorizacao({ ...formulario, fim: '2026-12-30' });
  expect(novos && mesmosDados(otavio, novos)).toBe(false);
  expect(novos && resumirMudanca(otavio.validade, novos.validade, HOJE)).toBe('Antes, valia até 28/12.');
  expect(resumirMudanca(otavio.validade, { tipo: 'UM_DIA', dia: HOJE }, HOJE)).toBe('Antes, valia de 24 a 28/12.');
});

it('confere a autorização antes de enviar', () => {
  const vazia = autorizacaoVazia(HOJE);
  const conferir = (mudanca: Partial<typeof vazia>) => validarAutorizacao({ ...vazia, ...mudanca }, [...BLOQUEIOS]);
  expect(Object.keys(conferir({ nome: '  ' }))).toEqual(['nome', 'unidade']);
  const completa = { nome: 'ana', unidade: casa08, quemPediu: 'Ivo Sampaio' };
  expect(conferir(completa)).toEqual({});
  expect(conferir({ ...completa, quemPediu: ' ' })).toHaveProperty('quemPediu');
  expect(conferir({ ...completa, placa: 'AB-12' })).toEqual({ placa: 'Use ABC-1234 ou ABC1D23.' });
  expect(conferir({ ...completa, placa: 'ght5031' })).toEqual({ placa: 'Está bloqueada.' });
  expect(conferir({ ...completa, quando: 'PERIODO' })).toHaveProperty('fim');
  expect(conferir({ ...completa, quando: 'PERIODO', inicio: '2026-12-30', fim: HOJE })).toHaveProperty('fim');
  expect(conferir({ ...completa, quando: 'DIAS_DA_SEMANA' })).toHaveProperty('dias');
});

it('confere e monta o bloqueio', () => {
  const conferir = (mudanca: Partial<typeof BLOQUEIO_VAZIO>) => validarBloqueio({ ...BLOQUEIO_VAZIO, ...mudanca }, [...BLOQUEIOS]);
  const motivo = 'Uso de vaga';
  expect(Object.keys(conferir({}))).toEqual(['nome', 'motivo']);
  expect(conferir({ placa: 'HJK2207', motivo })).toEqual({});
  expect(conferir({ nome: 'edson falcao', motivo })).toEqual({ nome: 'Já está bloqueado.' });
  expect(conferir({ nome: 'Edson Falcão', placa: 'HJK2207', motivo })).toEqual({});
  expect(conferir({ placa: 'KZP 4410', motivo })).toEqual({ placa: 'Já está bloqueada.' });
  expect(conferir({ nome: 'Ana', motivo: 'Outro' })).toHaveProperty('detalhe');
  expect(montarBloqueio({ nome: 'gérson pacheco', placa: 'hjk2207', motivo, detalhe: 'Parou na 47. ' })).toEqual({
    nome: 'Gérson Pacheco',
    placa: 'HJK-2207',
    motivo: 'uso de vaga (parou na 47)',
  });
  expect(montarBloqueio({ ...BLOQUEIO_VAZIO, nome: 'Ana', motivo: 'Outro', detalhe: 'Gritou no portão' }).motivo).toBe('gritou no portão');
});

it('avisa que o bloqueio derruba a autorização, pelo nome ou pela placa', () => {
  const atingidas = (nome: string, placa: string) => autorizacoesAtingidas([...AUTORIZACOES], nome, placa);
  expect(atingidas('', '')).toEqual([]);
  expect(atingidas('', 'jva3318')).toHaveLength(1);
  expect(avisarAutorizacoes(atingidas('otavio reis', ''), HOJE)).toEqual({
    titulo: 'Tem autorização até 28/12',
    texto: 'Ivo Sampaio, da Casa\u00a008, pediu a entrada. Com o bloqueio, ela deixa de valer.',
  });
  expect(avisarAutorizacoes(atingidas('Otávio Reis', 'FHN2B47'), HOJE)?.titulo).toBe('Tem 2 autorizações');
});
