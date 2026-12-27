import { diasEntre } from '@/utils/datas';

export const DIAS_PARA_DESTACAR_ENCOMENDA = 7;

export function estaParada(chegada: string, agora: string): boolean {
  return diasEntre(chegada, agora) >= DIAS_PARA_DESTACAR_ENCOMENDA;
}

export function descreverEspera(dias: number): string {
  if (dias <= 0) return 'hoje';
  return dias === 1 ? '1 dia' : `${dias} dias`;
}
