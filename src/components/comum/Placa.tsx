import styles from './Placa.module.css';

export function Placa({ children }: { children: string }) {
  return (
    <span className={styles.placa}>
      <span className="visually-hidden">Placa </span>
      {children}
    </span>
  );
}
