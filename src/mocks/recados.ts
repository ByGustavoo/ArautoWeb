import type { RecadoResponseDTO } from '@/types/dto/portaria';

export interface RecadoFicticio extends Omit<RecadoResponseDTO, 'lido'> {
  lidoPor: number[];
  resolucao: { por: string; em: string } | null;
}

export const RECADOS: readonly RecadoFicticio[] = [
  {
    id: 6,
    categoria: 'SEGURANCA',
    texto: 'Edson Falcão, bloqueado, tentou entrar às 11:36. Se voltar, avisar a síndica.',
    autor: 'Marcos Ribeiro',
    dataHora: '2026-12-26T11:40',
    lidoPor: [1, 4],
    resolucao: null,
  },
  {
    id: 5,
    categoria: 'MANUTENCAO',
    texto: 'Portão da garagem B está travando. O técnico vem segunda, às 9h.',
    autor: 'Antônio Farias',
    dataHora: '2026-12-26T05:52',
    lidoPor: [3],
    resolucao: null,
  },
  {
    id: 4,
    categoria: 'MANUTENCAO',
    texto: 'Interfone da Casa 05 estava mudo. A empresa trocou a peça.',
    autor: 'Joana Melo',
    dataHora: '2026-12-25T20:14',
    lidoPor: [1, 2, 3, 4],
    resolucao: { por: 'Marcos Ribeiro', em: '2026-12-26T09:20' },
  },
  {
    id: 3,
    categoria: 'MANUTENCAO',
    texto: 'Lâmpada da entrada do bloco A queimou.',
    autor: 'Marcos Ribeiro',
    dataHora: '2026-12-25T16:42',
    lidoPor: [1, 2, 3, 4],
    resolucao: { por: 'Antônio Farias', em: '2026-12-26T01:35' },
  },
  {
    id: 2,
    categoria: 'ENCOMENDA',
    texto: 'Morador da C\u00a0—\u00a0604 pediu para guardar as 2 caixas até a volta de viagem.',
    autor: 'Marcos Ribeiro',
    dataHora: '2026-12-24T17:58',
    lidoPor: [1, 2, 3, 4],
    resolucao: null,
  },
  {
    id: 1,
    categoria: 'OUTRA',
    texto: 'Chave do salão de festas ficou com a B\u00a0—\u00a0304.',
    autor: 'Joana Melo',
    dataHora: '2026-12-17T21:05',
    lidoPor: [1, 2, 3, 4],
    resolucao: { por: 'Marcos Ribeiro', em: '2026-12-18T08:10' },
  },
];
