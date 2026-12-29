import type { LucideIcon } from 'lucide-react';
import { iniciais } from '@/utils/iniciais';
import styles from './Iniciais.module.css';

type IniciaisProps = { nome: string; icone?: never } | { nome?: never; icone: LucideIcon };

export function Iniciais({ nome, icone: Icone }: IniciaisProps) {
  return (
    <span className={styles.iniciais} aria-hidden="true">
      {Icone ? <Icone size={16} strokeWidth={2} /> : iniciais(nome)}
    </span>
  );
}
