import { beforeEach, expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { UNIDADES } from '@/mocks/unidades';
import { compararPlanilha, resumirPlanilha } from '@/regras/importacao';
import { consultar } from './consultaService';
import { importarPlanilha, lerPlanilha } from './importacaoService';
import { buscarPaginaDaUnidade, buscarUnidades } from './unidadesService';

const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;
const helena = { id: IDS_FICTICIOS.helena, nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null } as const;
const arquivo = 'moradores-dezembro.xlsx';

beforeEach(() => {
  REGISTROS_DA_SESSAO.unidades = [...UNIDADES];
  REGISTROS_DA_SESSAO.importacoes = [];
});

it('ler não salva nada', async () => {
  const { linhas } = await lerPlanilha({ arquivo }, helena);
  expect(linhas).toHaveLength(142);
  expect(REGISTROS_DA_SESSAO.unidades).toEqual([...UNIDADES]);
});

it('salva as 23 mudanças, deixa as linhas com erro de fora e guarda quem importou', async () => {
  const { linhas } = await lerPlanilha({ arquivo }, helena);
  expect(await importarPlanilha({ arquivo, linhas }, helena)).toMatchObject({ mudancasSalvas: 23 });
  expect(await buscarUnidades()).toHaveLength(139);
  const [a104, casa13, c303, c304] = await Promise.all(['a-104', 'casa-13', 'c-303', 'c-304'].map(buscarPaginaDaUnidade));
  expect(a104?.unidade.moradores.map(({ nome, titular }) => [nome, titular])).toEqual([['Vera Pacheco', true], ['Caio Pacheco', false]]);
  expect(casa13?.unidade).toMatchObject({ ramal: '4013', moradores: [{ nome: 'Davi Rezende', titular: true }, { nome: 'Luísa Rezende' }] });
  expect(c303?.unidade.veiculos.some(({ placa }) => placa === 'AB-12')).toBe(false);
  expect(c304?.unidade.moradores[0]).toMatchObject({ nome: 'Lia Falcone', titular: true });
  expect(REGISTROS_DA_SESSAO.importacoes).toMatchObject([{ arquivo, por: 'Helena Prado' }]);
  expect(REGISTROS_DA_SESSAO.importacoes[0]?.mudancas).toHaveLength(23);
  expect((await consultar('Ravi Antunes')).pessoas[0]).toMatchObject({ nome: 'Ravi Antunes', tipo: 'MORADOR' });
});

it('ao enviar a mesma planilha de novo, não sobra mudança para salvar', async () => {
  const primeira = await lerPlanilha({ arquivo }, helena);
  await importarPlanilha({ arquivo, linhas: primeira.linhas }, helena);
  const { linhas, unidades, bloqueios } = await lerPlanilha({ arquivo }, helena);
  expect(resumirPlanilha(compararPlanilha(linhas, unidades, bloqueios).linhas)).toEqual({ novos: 0, alterados: 0, iguais: 139, comErro: 3 });
  await expect(importarPlanilha({ arquivo, linhas }, helena)).rejects.toThrow('não tem mudanças');
});

it('recusa o porteiro', async () => {
  await expect(lerPlanilha({ arquivo }, marcos)).rejects.toThrow('Só o síndico');
  await expect(importarPlanilha({ arquivo, linhas: [] }, marcos)).rejects.toThrow('Só o síndico');
});
