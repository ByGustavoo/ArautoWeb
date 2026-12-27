import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Cartao.module.css';

interface CartaoProps {
  titulo: string;
  complemento?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Cartao({ titulo, complemento, className, children }: CartaoProps) {
  return (
    <section className={juntarClasses(styles.cartao, className)}>
      <header className={styles.topo}>
        <h2>{titulo}</h2>
        {complemento ? <div className={styles.complemento}>{complemento}</div> : null}
      </header>
      {children}
    </section>
  );
}
