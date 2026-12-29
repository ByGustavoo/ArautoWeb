import { beforeEach, expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { UNIDADES } from '@/mocks/unidades';
import type { CadastrarUnidadeRequestDTO } from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { consultar } from './consultaService';
import { buscarEncomendas } from './encomendasService';
import {
  buscarPaginaDaUnidade,
  buscarUnidades,
  cadastrarUnidade,
  editarUnidade,
  excluirUnidade,
  guardarMorador,
  guardarVeiculo,
  removerMorador,
  removerVeiculo,
} from './unidadesService';

const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;
const helena = { id: IDS_FICTICIOS.helena, nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null } as const;
const nova: CadastrarUnidadeRequestDTO = {
  unidade: { bloco: 'A', apartamento: '107' },
  ramal: '1107',
  vagas: [],
  titular: { nome: 'Beatriz Amorim', telefone: null },
};

const achar = async (unidade: Unidade) =>
  (await buscarUnidades()).find((candidata) => chaveDaUnidade(candidata.unidade) === chaveDaUnidade(unidade));

beforeEach(() => {
  REGISTROS_DA_SESSAO.unidades = [...UNIDADES];
  REGISTROS_DA_SESSAO.acoesEmUnidades = [];
});

it('conta as encomendas para retirar de cada unidade', async () => {
  expect(await achar({ bloco: 'A', apartamento: '102' })).toMatchObject({ encomendasPendentes: 1 });
  expect(await achar({ bloco: 'A', apartamento: '205' })).toMatchObject({ encomendasPendentes: 2 });
  expect(await achar({ bloco: 'A', apartamento: '101' })).toMatchObject({ encomendasPendentes: 0 });
});

it('cadastra na ordem certa e guarda quem cadastrou', async () => {
  await cadastrarUnidade(nova, helena);
  const unidades = await buscarUnidades();
  expect(unidades).toHaveLength(139);
  expect(unidades.slice(5, 8).map(({ unidade }) => chaveDaUnidade(unidade))).toEqual(['a-106', 'a-107', 'a-201']);
  expect(REGISTROS_DA_SESSAO.acoesEmUnidades).toMatchObject([{ unidade: nova.unidade, por: 'Helena Prado' }]);
});

it('a unidade nova aparece na Consulta e em Encomendas', async () => {
  await cadastrarUnidade(nova, helena);
  const { pessoas } = await consultar('Beatriz Amorim');
  expect(pessoas[0]).toMatchObject({ nome: 'Beatriz Amorim', tipo: 'MORADOR', destino: { ramal: '1107' } });
  const { unidades } = await buscarEncomendas();
  expect(unidades).toHaveLength(139);
});

it('recusa o porteiro, a unidade repetida e o ramal repetido', async () => {
  await expect(cadastrarUnidade(nova, marcos)).rejects.toThrow('Só o síndico');
  await expect(cadastrarUnidade({ ...nova, unidade: { bloco: 'A', apartamento: '104' } }, helena)).rejects.toThrow('já existe');
  await expect(cadastrarUnidade({ ...nova, ramal: '1101' }, helena)).rejects.toThrow('já existe');
  expect(await buscarUnidades()).toHaveLength(138);
});

it('não repete placas nem ramais nos dados fictícios', () => {
  const placas = UNIDADES.flatMap(({ veiculos }) => veiculos.map(({ placa }) => placa));
  expect(new Set(placas).size).toBe(placas.length);
  expect(new Set(UNIDADES.map(({ ramal }) => ramal)).size).toBe(138);
});

const morador = { nomeAtual: null, nome: 'Lucas Dias', telefone: null, titular: false };
const veiculo = { placaAtual: null, placa: 'SGT2H45', modelo: 'Fiat Pulse', cor: 'cinza' };

it('junta o cadastro e o movimento de uma unidade só', async () => {
  const pagina = await buscarPaginaDaUnidade('b-304');
  expect(pagina?.unidade.ramal).toBe('2304');
  expect(pagina?.podeExcluir).toBe(false);
  const { entradas = [], encomendasPendentes = [], encomendasRetiradas = [] } = pagina ?? {};
  const todas = [...entradas, ...encomendasPendentes, ...encomendasRetiradas];
  expect(entradas.length).toBeGreaterThan(0);
  expect(encomendasRetiradas.length).toBeGreaterThan(0);
  expect(todas.every(({ unidade }) => unidade && chaveDaUnidade(unidade) === 'b-304')).toBe(true);
  expect(await buscarPaginaDaUnidade('z-999')).toBeNull();
});

it('adiciona morador e veículo, que passam a aparecer na Consulta', async () => {
  await guardarMorador('b-304', morador, helena);
  await guardarVeiculo('b-304', veiculo, helena);
  expect((await consultar('Lucas Dias')).pessoas[0]).toMatchObject({ tipo: 'MORADOR', nome: 'Lucas Dias' });
  expect((await consultar('SGT2H45')).pessoas[0]).toMatchObject({ nome: 'Renata Dias', placa: 'SGT2H45' });
  expect(REGISTROS_DA_SESSAO.acoesEmUnidades).toHaveLength(2);
});

it('só remove o titular quando alguém assume', async () => {
  await expect(removerMorador('b-304', { nome: 'Renata Dias', novoTitular: null }, helena)).rejects.toThrow('Escolha quem');
  await expect(removerMorador('b-304', { nome: 'Renata Dias', novoTitular: 'Renata Dias' }, helena)).rejects.toThrow('Escolha quem');
  const { moradores } = await removerMorador('b-304', { nome: 'Renata Dias', novoTitular: 'Pedro Dias' }, helena);
  expect(moradores[0]).toMatchObject({ nome: 'Pedro Dias', titular: true });
});

it('recusa placa de outra unidade e ramal repetido', async () => {
  await guardarVeiculo('b-304', veiculo, helena);
  await expect(guardarVeiculo('a-101', veiculo, helena)).rejects.toThrow('já está');
  await expect(editarUnidade('b-304', { ramal: '1101', vagas: [] }, helena)).rejects.toThrow('ramal');
  expect((await removerVeiculo('b-304', 'SGT2H45', helena)).veiculos.some(({ placa }) => placa === 'SGT2H45')).toBe(false);
});

it('o porteiro não altera nada', async () => {
  await expect(guardarMorador('b-304', morador, marcos)).rejects.toThrow('Só o síndico');
  await expect(guardarVeiculo('b-304', veiculo, marcos)).rejects.toThrow('Só o síndico');
  await expect(editarUnidade('b-304', { ramal: '9999', vagas: [] }, marcos)).rejects.toThrow('Só o síndico');
  await expect(excluirUnidade('b-304', marcos)).rejects.toThrow('Só o síndico');
});

it('só exclui a unidade vazia e sem histórico', async () => {
  await expect(excluirUnidade('b-304', helena)).rejects.toThrow('histórico');
  await cadastrarUnidade({ ...nova, titular: null }, helena);
  expect((await buscarPaginaDaUnidade('a-107'))?.podeExcluir).toBe(true);
  await excluirUnidade('a-107', helena);
  expect(await buscarPaginaDaUnidade('a-107')).toBeNull();
  expect(await buscarUnidades()).toHaveLength(138);
});
