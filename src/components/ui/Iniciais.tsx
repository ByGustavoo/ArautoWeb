import type { LucideIcon } from 'lucide-react';
import { iniciais } from '@/utils/iniciais';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Iniciais.module.css';

type IniciaisProps = { grande?: boolean } & ({ nome: string; icone?: never } | { nome?: never; icone: LucideIcon });

export function Iniciais({ nome, icone: Icone, grande = false }: IniciaisProps) {
  return (
    <span className={juntarClasses(styles.iniciais, grande && styles.grande)} aria-hidden="true">
      {Icone ? <Icone size={grande ? 24 : 16} strokeWidth={2} /> : iniciais(nome)}
    </span>
  );
}
