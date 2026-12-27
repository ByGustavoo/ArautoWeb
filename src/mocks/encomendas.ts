import type { EncomendaResponseDTO } from '@/types/dto/portaria';

export const ENCOMENDAS_PENDENTES: readonly EncomendaResponseDTO[] = [
  { id: 1, unidade: { bloco: 'C', apartamento: '604' }, destinatario: 'Fernanda Lopes', volumes: '2 caixas', transportadora: 'Correios', chegada: '2026-12-15T08:00' },
  { id: 2, unidade: { bloco: 'A', apartamento: '306' }, destinatario: 'Júlio Amaral', volumes: '1 envelope', transportadora: 'Jadlog', chegada: '2026-12-17T09:07' },
  { id: 3, unidade: { bloco: 'B', apartamento: '101' }, destinatario: 'Marta Siqueira', volumes: '3 caixas', transportadora: 'Mercado Livre', chegada: '2026-12-19T10:14' },
  { id: 4, unidade: { bloco: 'B', apartamento: '304' }, destinatario: 'Renata Dias', volumes: '1 caixa', transportadora: 'Amazon', chegada: '2026-12-22T11:21' },
  { id: 5, unidade: { bloco: 'A', apartamento: '102' }, destinatario: 'Célia Barros', volumes: '1 pacote', transportadora: 'Shopee', chegada: '2026-12-22T12:28' },
  { id: 6, unidade: { casa: '03' }, destinatario: 'Hugo Sales', volumes: '2 caixas', transportadora: 'Mercado Livre', chegada: '2026-12-23T13:35' },
  { id: 7, unidade: { bloco: 'C', apartamento: '402' }, destinatario: 'Nádia Porto', volumes: '1 pacote', transportadora: 'Correios', chegada: '2026-12-23T08:42' },
  { id: 8, unidade: { bloco: 'B', apartamento: '506' }, destinatario: 'Artur Gomes', volumes: '1 caixa', transportadora: 'Amazon', chegada: '2026-12-24T09:49' },
  { id: 9, unidade: { bloco: 'A', apartamento: '205' }, destinatario: 'Lara Pires', volumes: '1 pacote', transportadora: 'Shopee', chegada: '2026-12-24T10:56' },
  { id: 10, unidade: { bloco: 'B', apartamento: '702' }, destinatario: 'Rui Teixeira', volumes: '1 caixa', transportadora: 'Mercado Livre', chegada: '2026-12-26T11:03' },
  { id: 11, unidade: { bloco: 'A', apartamento: '306' }, destinatario: 'Júlio Amaral', volumes: '1 pacote', transportadora: 'Jadlog', chegada: '2026-12-26T12:10' },
  { id: 12, unidade: { bloco: 'C', apartamento: '105' }, destinatario: 'Milena Castro', volumes: '2 caixas', transportadora: 'Mercado Livre', chegada: '2026-12-26T13:17' },
  { id: 13, unidade: { bloco: 'A', apartamento: '205' }, destinatario: 'Lara Pires', volumes: '1 envelope', transportadora: 'Correios', chegada: '2026-12-26T08:24' },
  { id: 14, unidade: { bloco: 'C', apartamento: '201' }, destinatario: 'Regina Vasques', volumes: '1 pacote', transportadora: 'Correios', chegada: '2026-12-26T09:31' },
];
