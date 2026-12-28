import type { BloqueioResponseDTO } from '@/types/dto/consulta';

export const BLOQUEIOS: readonly BloqueioResponseDTO[] = [
  { id: 1, nome: 'Edson Falcão', placa: 'GHT-5031', motivo: 'ameaça a morador em 02/11/2026', bloqueadoPor: 'Helena Prado, síndica', data: '2026-11-03' },
  { id: 2, nome: 'Rogério Tavares', placa: null, motivo: 'vendas de porta em porta sem autorização', bloqueadoPor: 'Helena Prado, síndica', data: '2026-10-09' },
  { id: 3, nome: null, placa: 'KZP-4410', motivo: 'estacionou nas vagas dos moradores três vezes', bloqueadoPor: 'Helena Prado, síndica', data: '2026-12-01' },
  { id: 4, nome: 'Nilton Barreto', placa: null, motivo: 'tentou entrar com o documento de outra pessoa', bloqueadoPor: 'Helena Prado, síndica', data: '2026-11-20' },
];
