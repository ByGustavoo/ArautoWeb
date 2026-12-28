import { Clock } from 'lucide-react';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from '@/regras/encomendas';
import styles from './Encomendas.module.css';

export function SeloDeDias({ dias, children }: { dias: number; children: string }) {
  if (dias < DIAS_PARA_DESTACAR_ENCOMENDA) return <span className={styles.dias}>{children}</span>;
  return (
    <span className={styles.selo}>
      <Clock size={14} strokeWidth={2} aria-hidden="true" />
      {children}
    </span>
  );
}
