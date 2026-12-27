import type { RecadoResponseDTO } from '@/types/dto/portaria';

export const RECADOS_EM_ABERTO: readonly RecadoResponseDTO[] = [
  {
    id: 3,
    categoria: 'SEGURANCA',
    texto: 'Edson Falcão, bloqueado, tentou entrar às 11:36. Se voltar, avisar a síndica.',
    autor: 'Marcos Ribeiro',
    dataHora: '2026-12-26T11:40',
    lido: true,
  },
  {
    id: 2,
    categoria: 'MANUTENCAO',
    texto: 'Portão da garagem B está travando. O técnico vem segunda, às 9h.',
    autor: 'Antônio Farias',
    dataHora: '2026-12-26T05:52',
    lido: false,
  },
  {
    id: 1,
    categoria: 'ENCOMENDA',
    texto: 'Morador da C — 604 pediu para guardar as 2 caixas até a volta de viagem.',
    autor: 'Marcos Ribeiro',
    dataHora: '2026-12-24T17:58',
    lido: true,
  },
];
