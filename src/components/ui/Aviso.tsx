import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Aviso.module.css';

interface AvisoProps {
  tom: 'positivo' | 'negativo' | 'destaque' | 'neutro';
  icone: LucideIcon;
  titulo: ReactNode;
  children?: ReactNode;
  role?: 'alert' | 'status';
}

export const Aviso = forwardRef<HTMLDivElement, AvisoProps>(function Aviso(
  { tom, icone: Icone, titulo, children, role },
  ref,
) {
  return (
    <div ref={ref} className={juntarClasses(styles.aviso, styles[tom])} role={role} tabIndex={-1}>
      <Icone className={styles.icone} size={22} strokeWidth={2} aria-hidden="true" />
      <div className={styles.texto}>
        <strong>{titulo}</strong>
        {children}
      </div>
    </div>
  );
});
