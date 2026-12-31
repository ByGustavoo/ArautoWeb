import { Mail, Package, Package2, ShoppingBag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { tipoDoVolume } from '@/regras/encomendas';
import type { TipoDeVolume } from '@/regras/encomendas';

export const ICONES_DOS_VOLUMES: Record<TipoDeVolume, LucideIcon> = {
  caixa: Package,
  pacote: Package2,
  envelope: Mail,
  sacola: ShoppingBag,
};

export function iconeDaEncomenda(descricao: string | null): LucideIcon {
  return ICONES_DOS_VOLUMES[tipoDoVolume(descricao) ?? 'pacote'];
}
