import type { VisitaResponseDTO } from '@/types/dto/consulta';
import type { TipoPessoa } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';

export interface PessoaFicticia {
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  documento: string | null;
  placa: string | null;
  unidade: Unidade | null;
}

const visitante = (nome: string, unidade: Unidade | null, placa: string | null = null, documento: string | null = null): PessoaFicticia => ({
  nome,
  tipo: 'VISITANTE',
  empresa: null,
  documento,
  placa,
  unidade,
});

const A205 = { bloco: 'A', apartamento: '205' };
const A306 = { bloco: 'A', apartamento: '306' };
const A503 = { bloco: 'A', apartamento: '503' };
const B101 = { bloco: 'B', apartamento: '101' };
const B304 = { bloco: 'B', apartamento: '304' };
const B506 = { bloco: 'B', apartamento: '506' };
const C105 = { bloco: 'C', apartamento: '105' };
const C201 = { bloco: 'C', apartamento: '201' };

export const PESSOAS_CONHECIDAS: readonly PessoaFicticia[] = [
  visitante('Patrícia Lemos', C201, 'FHN2B47', 'RG 38.214.907-2'),
  visitante('Patrícia Leme', B506),
  visitante('Edson Falcão', B101, 'GHT-5031', 'RG 27.660.118-5'),
  visitante('Edson Faria', A205),
  visitante('Marina Teles', B304, 'LQE7A04'),
  visitante('Marina Telles', A503),
  visitante('Renata Diniz', C105),
  visitante('Renato Dias', A503),
  visitante('Leandro Pinho', A306),
  visitante('Rogério Tavares', null),
  {
    nome: 'Fabrício Nunes',
    tipo: 'ENTREGADOR',
    empresa: 'Mercado Livre',
    documento: null,
    placa: 'SGR3F62',
    unidade: C105,
  },
];

type LinhaDeVisita = [nome: string, dataHora: string, unidade: Unidade, morador: string, porteiro: string];

const LINHAS: LinhaDeVisita[] = [
  ['Patrícia Lemos', '2026-12-12T15:10', C201, 'Regina Vasques', 'Marcos Ribeiro'],
  ['Patrícia Lemos', '2026-11-21T14:32', C201, 'Regina Vasques', 'Marcos Ribeiro'],
  ['Patrícia Lemos', '2026-10-03T16:05', C201, 'Regina Vasques', 'Joana Melo'],
  ['Patrícia Lemos', '2026-08-15T11:48', C201, 'Regina Vasques', 'Antônio Farias'],
  ['Patrícia Leme', '2026-12-06T13:20', B506, 'Artur Gomes', 'Marcos Ribeiro'],
  ['Patrícia Leme', '2026-09-20T10:45', B506, 'Artur Gomes', 'Antônio Farias'],
  ['Edson Falcão', '2026-11-02T19:20', B101, 'Marta Siqueira', 'Antônio Farias'],
  ['Edson Falcão', '2026-10-18T18:42', B101, 'Marta Siqueira', 'Antônio Farias'],
  ['Edson Faria', '2026-12-17T09:15', A205, 'Lara Pires', 'Marcos Ribeiro'],
  ['Marina Teles', '2026-12-19T16:40', B304, 'Renata Dias', 'Marcos Ribeiro'],
  ['Marina Teles', '2026-12-05T15:12', B304, 'Renata Dias', 'Marcos Ribeiro'],
  ['Marina Teles', '2026-11-28T17:03', B304, 'Renata Dias', 'Joana Melo'],
  ['Marina Teles', '2026-11-14T10:26', B304, 'Renata Dias', 'Marcos Ribeiro'],
  ['Marina Teles', '2026-10-31T19:51', B304, 'Renata Dias', 'Antônio Farias'],
  ['Marina Teles', '2026-10-17T16:18', B304, 'Renata Dias', 'Marcos Ribeiro'],
  ['Marina Teles', '2026-10-03T14:09', B304, 'Renata Dias', 'Joana Melo'],
  ['Marina Telles', '2026-11-08T11:30', A503, 'Lúcia Neri', 'Marcos Ribeiro'],
  ['Renata Diniz', '2026-12-13T12:05', C105, 'Milena Castro', 'Marcos Ribeiro'],
  ['Renata Diniz', '2026-10-25T17:40', C105, 'Milena Castro', 'Joana Melo'],
  ['Renato Dias', '2026-12-20T14:50', A503, 'Lúcia Neri', 'Antônio Farias'],
  ['Leandro Pinho', '2026-11-30T08:35', A306, 'Júlio Amaral', 'Marcos Ribeiro'],
];

const ENTREGAS_DO_FABRICIO: LinhaDeVisita[] = [
  ['Fabrício Nunes', '2026-12-22T10:18', C105, 'Milena Castro', 'Marcos Ribeiro'],
  ['Fabrício Nunes', '2026-12-10T15:36', B304, 'Renata Dias', 'Marcos Ribeiro'],
  ['Fabrício Nunes', '2026-11-27T11:02', C105, 'Igor Castro', 'Antônio Farias'],
  ['Fabrício Nunes', '2026-11-09T16:47', A306, 'Júlio Amaral', 'Marcos Ribeiro'],
  ['Fabrício Nunes', '2026-10-21T09:55', C105, 'Milena Castro', 'Marcos Ribeiro'],
];

export const VISITAS_ANTERIORES: readonly VisitaResponseDTO[] = [
  {
    id: 'negada-1',
    nome: 'Edson Falcão',
    tipo: 'VISITANTE',
    empresa: null,
    dataHora: '2026-12-26T11:36',
    unidade: B101,
    morador: null,
    porteiro: 'Marcos Ribeiro',
    negada: true,
  },
  ...LINHAS.map(([nome, dataHora, unidade, morador, porteiro], indice) => ({
    id: `anterior-${indice + 1}`,
    nome,
    tipo: 'VISITANTE' as const,
    empresa: null,
    dataHora,
    unidade,
    morador,
    porteiro,
    negada: false,
  })),
  ...ENTREGAS_DO_FABRICIO.map(([nome, dataHora, unidade, morador, porteiro], indice) => ({
    id: `entrega-${indice + 1}`,
    nome,
    tipo: 'ENTREGADOR' as const,
    empresa: 'Mercado Livre',
    dataHora,
    unidade,
    morador,
    porteiro,
    negada: false,
  })),
];
