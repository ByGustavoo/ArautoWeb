import { expect, it } from 'vitest';
import type { AcaoResponseDTO } from '@/types/dto/registroDeAcoes';
import { escreverPeriodo, lerPeriodo, periodoAteHoje } from './movimentoNoPeriodo';
import {
  PERIODOS_DO_REGISTRO,
  PERIODO_PADRAO_DO_REGISTRO,
  contarMudancas,
  descreverCargo,
  descreverQuando,
  filtrarAcoes,
  montarAcoes,
  nomearPeriodo,
} from './registroDeAcoes';

const AGORA = '2026-12-26T14:32';

const acao = (dados: Partial<AcaoResponseDTO>): AcaoResponseDTO => ({
  id: 'x',
  em: AGORA,
  por: 'Marcos Ribeiro',
  tipo: 'ENTRADA',
  descricao: 'Registrou a entrada de',
  alvo: 'Rafael Nogueira',
  unidade: { bloco: 'B', apartamento: '304' },
  pessoas: ['Rafael Nogueira'],
  placas: ['RKT4E29'],
  importacao: null,
  ...dados,
});

const ACOES = [
  acao({ id: 'entrada' }),
  acao({ id: 'bloqueio', tipo: 'BLOQUEIO', por: 'Helena Prado', unidade: null, pessoas: [], placas: ['KZP-4410'] }),
  acao({ id: 'turno', tipo: 'TURNO', unidade: null, pessoas: [], placas: [] }),
];

const achar = (filtros: Partial<Parameters<typeof filtrarAcoes>[1]>) =>
  filtrarAcoes(ACOES, { filtro: 'TUDO', usuario: null, busca: '', ...filtros }).map(({ id }) => id);

it('filtra por tipo, com os bloqueios junto das autorizações', () => {
  expect(achar({})).toHaveLength(3);
  expect(achar({ filtro: 'AUTORIZACOES' })).toEqual(['bloqueio']);
  expect(achar({ filtro: 'TURNO' })).toEqual(['turno']);
});

it('filtra por usuário e por busca, juntos ou separados', () => {
  expect(achar({ usuario: 'Helena Prado' })).toEqual(['bloqueio']);
  expect(achar({ busca: 'rafael' })).toEqual(['entrada']);
  expect(achar({ busca: 'kzp4410' })).toEqual(['bloqueio']);
  expect(achar({ busca: 'B 304' })).toEqual(['entrada']);
  expect(achar({ busca: '   ' })).toHaveLength(3);
  expect(achar({ usuario: 'Helena Prado', busca: 'rafael' })).toEqual([]);
});

it('mostra a última de duas ações no mesmo minuto em cima', () => {
  const recado = (id: number) => ({ id, autor: 'Joana Melo', dataHora: AGORA, resolucao: null });
  const vazias = {
    autorizacoes: [], edicoes: [], cancelamentos: [], bloqueios: [], desbloqueios: [], acoesEmUnidades: [],
    acoesEmUsuarios: [],
    nomesDoCondominio: [],
    importacoes: [], encomendas: [], retiradas: [], entradas: [], reaberturas: [], trocasDeTurno: [],
  };
  expect(montarAcoes({ ...vazias, recados: [recado(2), recado(1)] }).map(({ id }) => id)).toEqual(['recado-2', 'recado-1']);
});

it('conta quem passou o turno e quem assumiu a portaria', () => {
  const nada = {
    autorizacoes: [], edicoes: [], cancelamentos: [], bloqueios: [], desbloqueios: [], acoesEmUnidades: [],
    acoesEmUsuarios: [], nomesDoCondominio: [], importacoes: [], encomendas: [], retiradas: [], entradas: [],
    recados: [], reaberturas: [],
  };
  const trocar = (de: string | null, por: string) => ({ de, para: 'Joana Melo', por, em: AGORA });
  const trocasDeTurno = [trocar('Marcos Ribeiro', 'Marcos Ribeiro'), trocar('Marcos Ribeiro', 'Joana Melo'), trocar(null, 'Joana Melo')];
  const acoes = montarAcoes({ ...nada, trocasDeTurno }).reverse();
  expect(acoes.map(({ por, descricao, alvo }) => [por, descricao, alvo])).toEqual([
    ['Marcos Ribeiro', 'Passou o turno para', 'Joana Melo'],
    ['Joana Melo', 'Assumiu a portaria no lugar de', 'Marcos Ribeiro'],
    ['Joana Melo', 'Assumiu a portaria', null],
  ]);
});

it('escreve quando foi, os períodos, as mudanças e o cargo', () => {
  expect(descreverQuando('2026-12-26T14:21', AGORA)).toBe('Hoje, 14:21');
  expect(descreverQuando('2026-12-25T20:14', AGORA)).toBe('Ontem, 20:14');
  expect(descreverQuando('2026-12-01T10:05', AGORA)).toBe('01/12, 10:05');
  expect(descreverQuando('2025-12-01T10:05', AGORA)).toBe('01/12/2025, 10:05');
  expect(PERIODOS_DO_REGISTRO.map(nomearPeriodo)).toEqual(['Hoje', 'Hoje e ontem', '7 dias', '30 dias']);
  expect([1, 23].map(contarMudancas)).toEqual(['1 mudança', '23 mudanças']);
  expect(descreverCargo({ nome: 'Otto Lins', cargo: 'Porteiro', ativo: false })).toBe('Porteiro, desativado');
});

it('guarda o período no endereço, com hoje e ontem de padrão', () => {
  const ler = (endereco: string) =>
    lerPeriodo(new URLSearchParams(endereco), AGORA, PERIODOS_DO_REGISTRO, PERIODO_PADRAO_DO_REGISTRO);
  const escrever = (dias: number) =>
    escreverPeriodo(periodoAteHoje(dias, AGORA), AGORA, PERIODOS_DO_REGISTRO, PERIODO_PADRAO_DO_REGISTRO);
  expect(ler('')).toEqual({ inicio: '2026-12-25', fim: '2026-12-26' });
  expect(ler('periodo=1')).toEqual({ inicio: '2026-12-26', fim: '2026-12-26' });
  expect(ler('periodo=90')).toEqual({ inicio: '2026-12-25', fim: '2026-12-26' });
  expect(ler('de=2026-12-27&ate=2026-12-20')).toEqual({ inicio: '2026-12-25', fim: '2026-12-26' });
  expect([1, 2, 30].map(escrever)).toEqual([{ periodo: '1' }, {}, { periodo: '30' }]);
});
