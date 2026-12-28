import type { StatusConsulta } from '@/types/dto/consulta';
import type { ValidadeAutorizacao } from '@/types/dto/portaria';

interface SituacaoDaPessoa {
  bloqueada: boolean;
  moradora: boolean;
  autorizada: boolean;
  visitas: number;
}

export function definirStatus({ bloqueada, moradora, autorizada, visitas }: SituacaoDaPessoa): StatusConsulta {
  if (bloqueada) return 'BLOQUEADO';
  if (moradora) return 'MORADOR';
  if (autorizada) return 'AUTORIZADO';
  return visitas > 0 ? 'CONHECIDO' : 'NOVO';
}

export function valeEm(validade: ValidadeAutorizacao, dataHora: string): boolean {
  const dia = dataHora.slice(0, 10);
  if (validade.tipo === 'UM_DIA') return validade.dia === dia;
  if (validade.tipo === 'PERIODO') return validade.inicio <= dia && dia <= validade.fim;
  return validade.dias.includes(new Date(`${dia}T00:00:00Z`).getUTCDay());
}
