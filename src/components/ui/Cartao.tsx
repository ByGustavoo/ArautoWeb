import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Cartao.module.css';

interface CartaoProps {
  titulo: ReactNode;
  etiqueta?: ReactNode;
  complemento?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Cartao({ titulo, etiqueta, complemento, className, children }: CartaoProps) {
  return (
    <section className={juntarClasses(styles.cartao, className)}>
      <header className={styles.topo}>
        <div className={juntarClasses(styles.titulo, Boolean(etiqueta) && styles.comEtiqueta)}>
          <h2>{titulo}</h2>
          {etiqueta}
        </div>
        {complemento ? <div className={styles.complemento}>{complemento}</div> : null}
      </header>
      {children}
    </section>
  );
}
