import { juntarClasses } from '@/utils/juntarClasses';
import { ehPlacaAntiga, formatarPlaca } from '@/utils/placas';
import styles from './Placa.module.css';

export function Placa({ children }: { children: string }) {
  return (
    <span className={styles.placa}>
      <span className="visually-hidden">Placa </span>
      {children}
    </span>
  );
}

export function PlacaDesenhada({ children, pequena = false }: { children: string; pequena?: boolean }) {
  const antiga = ehPlacaAntiga(children);

  return (
    <span className={juntarClasses(styles.desenhada, antiga && styles.antiga, pequena && styles.pequena)}>
      {antiga ? null : <small aria-hidden="true">BRASIL</small>}
      <strong>
        <span className="visually-hidden">Placa </span>
        {formatarPlaca(children)}
      </strong>
    </span>
  );
}
