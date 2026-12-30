import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import {
  buscarPassagemDeTurno,
  escreverRecado,
  marcarRecadosComoLidos,
  passarTurno,
  reabrirRecado,
  resolverRecado,
} from './passagemDeTurnoService';
import { buscarResumoDaPortaria } from './portariaService';

const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;
const joana = { id: IDS_FICTICIOS.joana, nome: 'Joana Melo', perfil: 'PORTEIRO', cargo: 'Porteira', turno: null } as const;
const helena = { id: IDS_FICTICIOS.helena, nome: 'Helena Prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null } as const;

it('traz os números do turno e só os resolvidos dos últimos 7 dias', async () => {
  const passagem = await buscarPassagemDeTurno(marcos);
  expect(passagem.numeros).toEqual({
    entradas: 23,
    entradasNegadas: 1,
    encomendasQueChegaram: 6,
    encomendasRetiradas: 2,
  });
  expect(passagem.emAberto.map(({ id }) => id)).toEqual([6, 5, 2]);
  expect(passagem.resolvidos.map(({ id }) => id)).toEqual([4, 3]);
  expect(passagem).toMatchObject({ autorizadosPorChegar: 4, encomendasPendentes: 14, encomendasParadas: 3 });
});

it('conta como novo por pessoa: a leitura da síndica não apaga o contador do porteiro', async () => {
  await marcarRecadosComoLidos([5], helena);
  expect((await buscarResumoDaPortaria(helena.id)).recadosNaoLidos).toBe(0);
  expect((await buscarResumoDaPortaria(marcos.id)).recadosNaoLidos).toBe(1);
  await marcarRecadosComoLidos([5], marcos);
  expect((await buscarResumoDaPortaria(marcos.id)).recadosNaoLidos).toBe(0);
});

it('escreve, resolve e reabre um recado, guardando quem fez', async () => {
  const novo = await escreverRecado({ texto: 'Torneira pingando', categoria: 'MANUTENCAO' }, marcos);
  expect(novo).toMatchObject({ id: 7, autor: 'Marcos Ribeiro', lido: true });

  await resolverRecado(novo.id, helena);
  const resolvida = await buscarPassagemDeTurno(marcos);
  expect(resolvida.emAberto).toHaveLength(3);
  expect(resolvida.resolvidos[0]).toMatchObject({ id: 7, resolucao: { por: 'Helena Prado', em: '2026-12-26T14:32' } });

  await reabrirRecado(novo.id, marcos);
  expect((await buscarPassagemDeTurno(marcos)).emAberto[0]).toMatchObject({ id: 7 });
  expect(REGISTROS_DA_SESSAO.reaberturas).toMatchObject([{ idRecado: 7, por: 'Marcos Ribeiro' }]);
});

it('só quem está na portaria passa, e só para outro porteiro que possa entrar', async () => {
  const { quemPodeAssumir } = await buscarPassagemDeTurno(marcos);
  expect(quemPodeAssumir.map(({ nome }) => nome)).toEqual(['Joana Melo', 'Antônio Farias']);

  await expect(passarTurno(helena, joana.id)).rejects.toThrow('Só quem está na portaria');
  await expect(passarTurno(joana, marcos.id)).rejects.toThrow('Só quem está na portaria');
  for (const id of [marcos.id, helena.id, IDS_FICTICIOS.otto, 'ninguem']) {
    await expect(passarTurno(marcos, id)).rejects.toThrow('Escolha um porteiro');
  }
  expect(REGISTROS_DA_SESSAO.trocasDeTurno).toEqual([]);
});

it('quem assume recebe os recados em aberto e começa os números do zero', async () => {
  await passarTurno(marcos, joana.id);
  await expect(passarTurno(marcos, joana.id)).rejects.toThrow();
  expect(REGISTROS_DA_SESSAO.trocasDeTurno).toEqual([
    { de: 'Marcos Ribeiro', para: 'Joana Melo', por: 'Marcos Ribeiro', em: '2026-12-26T14:32' },
  ]);

  const recebida = await buscarPassagemDeTurno(joana);
  expect(recebida.turno).toEqual({ idPorteiro: joana.id, porteiro: 'Joana Melo', inicio: '2026-12-26T14:32' });
  expect(recebida.emAberto).toHaveLength(4);
  expect(recebida.emAberto.filter(({ lido }) => !lido)).toHaveLength(3);
  expect(recebida.numeros.entradas).toBe(0);
});
