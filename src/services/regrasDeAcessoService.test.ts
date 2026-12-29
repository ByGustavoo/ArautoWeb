import { beforeEach, expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { AUTORIZACOES } from '@/mocks/autorizacoes';
import { BLOQUEIOS } from '@/mocks/bloqueios';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import type { AutorizarRequestDTO } from '@/types/dto/regrasDeAcesso';
import { consultar } from './consultaService';
import { buscarPainelDaPortaria } from './portariaService';
import {
  autorizar,
  bloquear,
  buscarRegrasDeAcesso,
  cancelarAutorizacao,
  desbloquear,
  editarAutorizacao,
} from './regrasDeAcessoService';

const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;
const helena = { id: IDS_FICTICIOS.helena, nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null } as const;
const sandra: AutorizarRequestDTO = {
  nome: 'Sandra Freitas',
  placa: 'HJK-2207',
  unidade: { bloco: 'C', apartamento: '402' },
  quemPediu: 'Nádia Porto',
  validade: { tipo: 'UM_DIA', dia: '2026-12-26' },
};

const statusDe = async (busca: string) => (await consultar(busca)).pessoas[0]?.status;
const aguardandoHoje = async () => (await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).autorizacoesDeHoje.map(({ nome }) => nome);

beforeEach(() => {
  Object.assign(REGISTROS_DA_SESSAO, {
    autorizacoes: [...AUTORIZACOES],
    bloqueios: [...BLOQUEIOS],
    cancelamentos: [],
    desbloqueios: [],
  });
});

it('traz as regras e a última tentativa de quem está bloqueado', async () => {
  const { autorizacoes, bloqueios } = await buscarRegrasDeAcesso();
  expect([autorizacoes.length, bloqueios.length]).toEqual([9, 4]);
  expect(bloqueios.map(({ ultimaTentativa }) => ultimaTentativa)).toEqual(['2026-12-26T11:36', null, null, null]);
  expect(await aguardandoHoje()).toHaveLength(6);
  expect(await statusDe('Nilton Barreto')).toBe('BLOQUEADO');
});

it('leva a autorização nova para a Portaria e a Consulta, e some ao cancelar', async () => {
  const { id } = await autorizar(sandra, marcos);
  expect(id).toBe(10);
  expect(await aguardandoHoje()).toContain('Sandra Freitas');
  expect(await statusDe('Sandra Freitas')).toBe('AUTORIZADO');

  await cancelarAutorizacao(id, marcos);
  expect(await aguardandoHoje()).not.toContain('Sandra Freitas');
  expect(REGISTROS_DA_SESSAO.cancelamentos).toMatchObject([{ autorizacao: { id }, por: 'Marcos Ribeiro' }]);
  expect((await autorizar(sandra, marcos)).id).toBe(11);
  await expect(cancelarAutorizacao(id, marcos)).rejects.toThrow();
});

it('deixa o porteiro editar a autorização de outra pessoa e grava quem mexeu', async () => {
  const editada = await editarAutorizacao(1, { ...sandra, validade: { tipo: 'UM_DIA', dia: '2026-12-28' } }, marcos);
  expect(editada).toMatchObject({ id: 1, registradaPor: 'Joana Melo', alteracao: { por: 'Marcos Ribeiro' } });
  expect(await aguardandoHoje()).toHaveLength(5);
});

it('bloqueia, derruba a autorização e não a devolve ao desbloquear', async () => {
  const { id } = await bloquear({ nome: 'Otávio Reis', placa: null, motivo: 'uso de vaga' }, helena);
  expect(await statusDe('Otávio Reis')).toBe('BLOQUEADO');
  expect(await aguardandoHoje()).not.toContain('Otávio Reis');

  await desbloquear({ idBloqueio: id, motivo: null }, helena);
  const { autorizacoes, bloqueios } = await buscarRegrasDeAcesso();
  expect(bloqueios).toHaveLength(4);
  expect(autorizacoes.map(({ nome }) => nome)).not.toContain('Otávio Reis');
  expect(REGISTROS_DA_SESSAO.desbloqueios).toMatchObject([{ bloqueio: { id }, por: 'Helena Prado' }]);
});

it('mostra na Consulta quem foi bloqueado sem nunca ter vindo, e cada placa bloqueada sem nome', async () => {
  await bloquear({ nome: 'Gérson Pacheco', placa: null, motivo: 'documento falso' }, helena);
  await bloquear({ nome: null, placa: 'HJK-2207', motivo: 'uso de vaga' }, helena);
  expect(await statusDe('Gérson Pacheco')).toBe('BLOQUEADO');
  expect(await statusDe('HJK2207')).toBe('BLOQUEADO');
  expect(await statusDe('KZP4410')).toBe('BLOQUEADO');
});

it('recusa placa bloqueada e bloqueio feito pelo porteiro', async () => {
  await expect(autorizar({ ...sandra, placa: 'ght5031' }, helena)).rejects.toThrow();
  await expect(bloquear({ nome: 'Ana', placa: null, motivo: 'uso de vaga' }, marcos)).rejects.toThrow();
  await expect(desbloquear({ idBloqueio: 1, motivo: null }, marcos)).rejects.toThrow();
  expect((await buscarRegrasDeAcesso()).bloqueios).toHaveLength(4);
});
