import type { TurnoResponseDTO } from '@/types/dto/portaria';
import { IDS_FICTICIOS } from './usuarios';

export const HORAS_DO_TURNO = 12;

export const TURNO_ATUAL: TurnoResponseDTO = {
  idPorteiro: IDS_FICTICIOS.marcos,
  porteiro: 'Marcos Ribeiro',
  inicio: '2026-12-26T06:00',
  fim: '2026-12-26T18:00',
  proximoPorteiro: 'Joana Melo',
};
