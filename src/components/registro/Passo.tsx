import { forwardRef } from 'react';
import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Registro.module.css';

interface PassoProps {
  numero: number;
  titulo: string;
  dica: ReactNode;
  encerrado?: boolean;
  children: ReactNode;
}

export const Passo = forwardRef<HTMLElement, PassoProps>(function Passo(
  { numero, titulo, dica, encerrado = false, children },
  ref,
) {
  return (
    <section ref={ref} className={juntarClasses(styles.passo, encerrado && styles.encerrado)}>
      <header className={styles.topo}>
        <span className={styles.numero} aria-hidden="true">
          {numero}
        </span>
        <div>
          <h2>{titulo}</h2>
          <p className={styles.dica} data-revela>
            {dica}
          </p>
        </div>
      </header>
      {children}
    </section>
  );
});
