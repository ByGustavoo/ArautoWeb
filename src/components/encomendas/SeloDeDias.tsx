import { Clock } from 'lucide-react';
import { nivelDaEspera } from '@/regras/encomendas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Encomendas.module.css';

interface SeloDeDiasProps {
  dias: number;
  sempreComRelogio?: boolean;
  children: string;
}

export function SeloDeDias({ dias, sempreComRelogio = false, children }: SeloDeDiasProps) {
  const nivel = nivelDaEspera(dias);
  if (nivel === 'tranquila' && !sempreComRelogio) return <span className={styles.dias}>{children}</span>;
  return (
    <span className={juntarClasses(styles.selo, styles[nivel])}>
      <Clock size={14} strokeWidth={2} aria-hidden="true" />
      {children}
    </span>
  );
}
