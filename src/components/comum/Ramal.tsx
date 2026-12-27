import { Phone } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Ramal.module.css';

export function Ramal({ children, compacto = false }: { children: string; compacto?: boolean }) {
  return (
    <span className={juntarClasses(styles.ramal, compacto && styles.compacto)}>
      <Phone size={compacto ? 14 : 15} strokeWidth={2} aria-hidden="true" />
      <span className="visually-hidden">Ramal </span>
      {children}
    </span>
  );
}
