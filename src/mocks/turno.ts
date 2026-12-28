import type { TurnoResponseDTO } from '@/types/dto/portaria';

export const HORAS_DO_TURNO = 12;

export const TURNO_ATUAL: TurnoResponseDTO = {
  idPorteiro: 1,
  porteiro: 'Marcos Ribeiro',
  inicio: '2026-12-26T06:00',
  fim: '2026-12-26T18:00',
  proximoPorteiro: 'Joana Melo',
};
