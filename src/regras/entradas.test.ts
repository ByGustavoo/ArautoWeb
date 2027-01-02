import { expect, it } from 'vitest';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import {
  agruparPorHora,
  descreverQuandoAnulou,
  descreverSemEscolha,
  filtrarEntradas,
  listarCamposDoRegistro,
  nomearEntradasDoDia,
  resumirEntradas,
  separarDiaDasEntradas,
  separarTipo,
  situacaoDaAnulacao,
  tomDaEntrada,
} from './entradas';

const AGORA = '2026-12-26T14:32';
const criar = (dados: Partial<RegistroDeEntradaResponseDTO>) =>
  ({
    nome: 'Rafael Nogueira',
    tipo: 'VISITANTE',
    placa: 'RKT4E29',
    situacao: 'REGISTRADA',
    porteiro: 'Marcos Ribeiro',
    dataHora: AGORA,
    ...dados,
  }) as RegistroDeEntradaResponseDTO;

const ENTRADAS = [
  criar({}),
  criar({ nome: 'Diego Santana', tipo: 'ENTREGADOR', placa: null }),
  criar({ nome: 'Edson Falcão', situacao: 'NEGADA', placa: 'GHT-5031' }),
  criar({ nome: 'Lívia Duarte', situacao: 'ANULADA', placa: null }),
];

it('separa por tipo e deixa negadas e anuladas em Não entraram', () => {
  const nomes = (filtro: Parameters<typeof filtrarEntradas>[1], busca?: string) =>
    filtrarEntradas(ENTRADAS, filtro, busca).map(({ nome }) => nome);
  expect(nomes('TODAS')).toHaveLength(4);
  expect(nomes('VISITANTES')).toEqual(['Rafael Nogueira']);
  expect(nomes('ENTREGADORES')).toEqual(['Diego Santana']);
  expect(nomes('OUTRAS')).toEqual(['Edson Falcão', 'Lívia Duarte']);
  expect(nomes('TODAS', 'livia')).toEqual(['Lívia Duarte']);
  expect(nomes('TODAS', 'ght 5031')).toEqual(['Edson Falcão']);
  expect(nomes('VISITANTES', 'edson')).toEqual([]);
});

it('resume o dia no título', () => {
  expect(resumirEntradas(ENTRADAS)).toBe('2 pessoas entraram, 1 foi barrada e 1 foi registrada por engano');
  expect(resumirEntradas(ENTRADAS.slice(0, 1))).toBe('1 pessoa entrou');
  expect(resumirEntradas([])).toBe('Ninguém entrou');
});

it('nomeia o dia escolhido', () => {
  expect(['2026-12-26', '2026-12-25', '2026-12-24'].map((dia) => separarDiaDasEntradas(dia, AGORA))).toEqual([
    { relativo: 'Hoje', semana: 'sábado', data: '26 de dezembro' },
    { relativo: 'Ontem', semana: 'sexta', data: '25 de dezembro' },
    { relativo: null, semana: 'Quinta', data: '24 de dezembro' },
  ]);
});

it('separa o papel da empresa para o crachá', () => {
  expect(separarTipo({ tipo: 'ENTREGADOR', empresa: 'Mercado Livre' })).toEqual({
    papel: 'Entregador',
    empresa: 'Mercado Livre',
  });
  expect(separarTipo({ tipo: 'ENTREGADOR', empresa: '' })).toEqual({ papel: 'Entregador', empresa: null });
  expect(separarTipo({ tipo: 'VISITANTE', empresa: null })).toEqual({ papel: 'Visitante', empresa: null });
});

it('junta as entradas da mesma hora, na ordem da lista', () => {
  const horarios = ['14:21', '14:08', '13:52', '09:40', '09:05'];
  const grupos = agruparPorHora(horarios.map((horario) => criar({ dataHora: `2026-12-26T${horario}` })));
  expect(grupos.map(({ hora, entradas }) => [hora, entradas.length])).toEqual([
    ['14h', 2],
    ['13h', 1],
    ['9h', 2],
  ]);
  expect(agruparPorHora([])).toEqual([]);
});

it('explica quem aparece quando ninguém foi escolhido', () => {
  const negada = criar({ id: 3, situacao: 'NEGADA' });
  const ultima = criar({ id: 2 });
  const anterior = criar({ id: 1 });
  const dia = [negada, ultima, anterior];
  expect(dia.map((entrada) => descreverSemEscolha(entrada, dia))).toEqual([
    'Mais recente da lista',
    'Última entrada do dia',
    'Mais recente da lista',
  ]);
});

it('dá a cor pelo que aconteceu e, para quem entrou, pelo tipo', () => {
  expect(ENTRADAS.map(tomDaEntrada)).toEqual(['visitante', 'entregador', 'negada', 'anulada']);
});

it('diz quando anulou, com o dia só quando é outro', () => {
  expect(descreverQuandoAnulou('2026-12-26T10:51', '2026-12-26T10:49')).toBe('Anulada às 10:51');
  expect(descreverQuandoAnulou(AGORA, '2026-12-20T08:00')).toBe('Anulada em 26/12, às 14:32');
});

it('deixa o porteiro anular a própria entrada por 10 minutos, e o síndico sempre', () => {
  const marcos = { nome: 'Marcos Ribeiro', perfil: 'PORTEIRO' as const };
  const joana = { nome: 'Joana Melo', perfil: 'PORTEIRO' as const };
  const helena = { nome: 'Helena Prado', perfil: 'SINDICO' as const };
  const pode = (dataHora: string, usuario: typeof marcos | typeof helena, situacao = 'REGISTRADA') =>
    situacaoDaAnulacao(criar({ dataHora, situacao: situacao as 'REGISTRADA' }), usuario, AGORA).pode;

  expect(situacaoDaAnulacao(criar({ dataHora: '2026-12-26T14:25' }), marcos, AGORA)).toEqual({
    pode: true,
    explicacao: 'Registrou errado? Anule em até 3 minutos. Depois, só o síndico.',
  });
  expect(situacaoDaAnulacao(criar({ dataHora: '2026-12-26T14:23' }), marcos, AGORA).explicacao).toContain('1 minuto.');
  expect(pode('2026-12-26T14:22', marcos)).toBe(false);
  expect(pode('2026-12-25T14:32', marcos)).toBe(false);
  expect(pode(AGORA, joana)).toBe(false);
  expect(pode('2026-12-20T08:00', helena)).toBe(true);
  expect(pode(AGORA, helena, 'NEGADA')).toBe(false);
});

it('diz no título de que dia é a lista', () => {
  expect(nomearEntradasDoDia('2026-12-26', '2026-12-26')).toBe('Entradas de hoje');
  expect(nomearEntradasDoDia('2026-12-25', '2026-12-26')).toBe('Entradas de ontem');
  expect(nomearEntradasDoDia('2026-12-20', '2026-12-26')).toBe('Entradas de 20/12');
});

it('lista os campos do registro conforme o que aconteceu', () => {
  const unidade = { bloco: 'B', apartamento: '304' };
  const listar = (dados: Partial<RegistroDeEntradaResponseDTO>) =>
    listarCamposDoRegistro(criar({ unidade, liberadoPor: null, autorizacao: null, motivo: null, anulacao: null, ...dados }), AGORA).map(
      ({ rotulo, valor }) => `${rotulo}: ${valor}`,
    );
  expect(listar({ liberadoPor: 'Renata Dias' })).toEqual([
    'Unidade: B — 304',
    'Autorização: Sem autorização',
    'Quem deixou entrar: Renata Dias',
    'Porteiro que registrou: Marcos Ribeiro',
  ]);
  expect(listar({ situacao: 'NEGADA' })).toEqual([
    'Motivo: Não informado',
    'Unidade: B — 304',
    'Porteiro que registrou: Marcos Ribeiro',
  ]);
  expect(listar({ situacao: 'NEGADA', motivo: 'Ninguém atendeu o interfone', unidade: null })).toEqual([
    'Motivo: Ninguém atendeu o interfone',
    'Unidade: Não informada',
    'Porteiro que registrou: Marcos Ribeiro',
  ]);
  expect(listar({ situacao: 'ANULADA', anulacao: { por: 'Gustavo Correa', em: AGORA } })).toEqual([
    'Motivo: Registrada por engano',
    'Unidade: B — 304',
    'Quem anulou: Gustavo Correa',
  ]);
});
