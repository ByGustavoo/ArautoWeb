import { Cena } from './Cena';
import styles from './Cenas.module.css';

export function CenaMorador() {
  return (
    <Cena>
      <path className={styles.fundo} d="M20 140V22h220v118z" />
      <path className={styles.detalheDoFundo} d="M20 56h220v5H20zM20 98h220v5H20z" />
      <path className={styles.detalheDoFundo} d="M30 36h20v20H30zM54 43h16v13H54zM84 36h14v20H84zM160 40h14v16h-14zM34 74h26v22H34zM192 78h18v18h-18zM214 72h18v24h-18zM30 112h22v28H30zM196 116h28v24h-28z" />
      <path className={styles.malha} d="M84 140v-34c0-18 13-27 30-30 5 7 27 7 32 0 17 3 30 12 30 30v34z" />
      <path className={styles.pescocoDoMorador} d="M120 60h20v18c-5 6-15 6-20 0z" />
      <path className={styles.rostoDoMorador} d="M111 36a19 19 0 0 1 38 0v12a19 19 0 0 1-38 0z" />
      <path className={styles.cabeloDoMorador} d="M111 46c3 1 5 4 6 7 4-4 22-4 26 0 1-3 3-6 6-7v4a19 19 0 0 1-38 0z" />
      <path className={styles.cabeloDoMorador} d="M109 42c-3-20 7-30 21-30 15 0 24 10 21 30-3-1-4-5-5-10-10 2-22 1-30-3-1 6-3 11-7 13z" />
      <circle className={styles.olho} cx="123" cy="43" r="2" />
      <circle className={styles.olho} cx="137" cy="43" r="2" />
      <path className={styles.sorriso} d="M124 53q6 6 12 0z" />
      <path className={styles.caixa} d="M96 92h68v44H96z" />
      <path className={styles.caixaEscura} d="M96 92h68v9H96z" />
      <path className={styles.fita} d="M123 92h14v19l-7-4-7 4z" />
      <path className={styles.mangaDaMalha} d="M88 108l2 20 12 6M172 108l-2 20-12 6" />
      <path className={styles.maosDoMorador} d="M101 133l9 1M159 133l-9 1" />
      <circle className={styles.bordaDoSelo} cx="196" cy="42" r="21" />
      <circle className={styles.selo} cx="196" cy="42" r="17" />
      <path className={styles.certo} d="M188 42l6 6 10-11" />
    </Cena>
  );
}
