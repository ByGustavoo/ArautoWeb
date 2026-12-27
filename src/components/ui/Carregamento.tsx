import styles from './Carregamento.module.css';

export function IndicadorGiratorio({ tamanho = 20 }: { tamanho?: number }) {
  return <span className={styles.spinner} style={{ width: tamanho, height: tamanho }} aria-hidden="true" />;
}
