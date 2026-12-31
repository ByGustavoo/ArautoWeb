import { Cena } from './Cena';
import { Rosto } from './Rosto';
import styles from './Cenas.module.css';

export function CenaVisitante() {
  return (
    <Cena>
      <path className={styles.fundo} d="M138 140V34a12 12 0 0 1 12-12h68a12 12 0 0 1 12 12v106z" />
      <path className={styles.detalheDoFundo} d="M132 34a4 4 0 0 1 4-4h96a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-96a4 4 0 0 1-4-4z" />
      <path className={styles.vidro} d="M152 140V54h64v86z" />
      <path className={styles.brilho} d="M160 104l30-50h12l-42 70z" />
      <path className={styles.divisoria} d="M184 54v86" />
      <path className={styles.puxador} d="M178 92v16M190 92v16" />
      <path className={styles.vaso} d="M232 140l-3-20h22l-3 20z" />
      <path className={styles.folha} d="M240 120c-14-6-15-20-11-28 9 4 12 14 11 28zM240 120c0-16 6-26 15-29 3 12-3 24-15 29z" />
      <path className={styles.cabeloDaVisita} d="M62 58c0-22 12-34 29-34s29 12 29 34c0 14 3 26 6 34H56c4-10 6-20 6-34z" />
      <path className={styles.mangaDaBlusa} d="M118 104l22 4" />
      <path className={styles.braco} d="M140 108l6-34" />
      <path className={styles.dedos} d="M142 66l-3-14M147 64V48M152 65l3-15M155 69l6-11M141 70l-7-7" />
      <path className={styles.peleDaVisita} d="M139 64c4-3 13-3 17 1l1 7c0 6-4 9-9 9s-9-4-9-9z" />
      <path className={styles.pescocoDaVisita} d="M82 70h18v20H82z" />
      <path className={styles.blusa} d="M50 140v-24c0-18 12-28 28-31 4 7 22 7 26 0 16 3 28 13 28 31v24z" />
      <path className={styles.peleDaVisita} d="M78 85c4 9 22 9 26 0l-4-2H82z" />
      <path className={styles.alcaDaBolsa} d="M66 90c14 14 40 34 52 50" />
      <path className={styles.peleDaVisita} d="M73 50a18 18 0 0 1 36 0v8a18 18 0 0 1-36 0z" />
      <path className={styles.cabeloDaVisita} d="M71 54c-1-18 8-27 20-27s21 9 20 27c-7-2-13-7-16-14-5 8-14 13-24 14z" />
      <Rosto x={91} y={60} />
    </Cena>
  );
}
