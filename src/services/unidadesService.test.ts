import { beforeEach, expect, it } from 'vitest';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { UNIDADES } from '@/mocks/unidades';
import type { CadastrarUnidadeRequestDTO } from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { consultar } from './consultaService';
import { buscarEncomendas } from './encomendasService';
import { buscarUnidades, cadastrarUnidade } from './unidadesService';

const marcos = { id: 1, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;
const helena = { id: 4, nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null } as const;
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
  REGISTROS_DA_SESSAO.cadastrosDeUnidades = [];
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
  expect(REGISTROS_DA_SESSAO.cadastrosDeUnidades).toMatchObject([{ unidade: nova.unidade, por: 'Helena Prado' }]);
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
