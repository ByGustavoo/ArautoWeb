import type { LucideIcon } from 'lucide-react';
import { Ban, House, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';
import type { StatusConsulta } from '@/types/dto/consulta';

export const STATUS_DA_CONSULTA: Record<StatusConsulta, { rotulo: string; icone: LucideIcon }> = {
  AUTORIZADO: { rotulo: 'Autorizado', icone: ShieldCheck },
  BLOQUEADO: { rotulo: 'Bloqueado', icone: Ban },
  CONHECIDO: { rotulo: 'Já conhecido', icone: UserCheck },
  NOVO: { rotulo: 'Novo', icone: UserPlus },
  MORADOR: { rotulo: 'Morador', icone: House },
};
