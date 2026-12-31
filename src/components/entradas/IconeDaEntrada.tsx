import { Ban, Package, Undo2, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { IconeRedondo } from '@/components/ui/IconeRedondo';
import { tomDaEntrada } from '@/regras/entradas';
import type { TomDaEntrada } from '@/regras/entradas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import tons from './Tons.module.css';

const ICONES: Record<TomDaEntrada, LucideIcon> = {
  visitante: UserRound,
  entregador: Package,
  negada: Ban,
  anulada: Undo2,
};

interface IconeDaEntradaProps {
  entrada: Pick<RegistroDeEntradaResponseDTO, 'tipo' | 'situacao'>;
  grande?: boolean;
  className?: string;
}

export function IconeDaEntrada({ entrada, grande, className }: IconeDaEntradaProps) {
  const tom = tomDaEntrada(entrada);
  return <IconeRedondo icone={ICONES[tom]} tom={tons[tom]} grande={grande} className={className} />;
}
