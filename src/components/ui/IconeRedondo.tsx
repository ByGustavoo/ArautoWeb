import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './IconeRedondo.module.css';

interface IconeRedondoProps {
  icone: LucideIcon;
  tom?: string;
  grande?: boolean;
  className?: string;
}

export function IconeRedondo({ icone: Icone, tom, grande = false, className }: IconeRedondoProps) {
  return (
    <span className={juntarClasses(styles.icone, tom, grande && styles.grande, className)} data-retrato={grande || undefined} aria-hidden="true">
      <Icone size={grande ? 40 : 18} strokeWidth={2} />
    </span>
  );
}
