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
      <path className={styles.braco} d="M120 104l24.5 8.5" />
      <path className={styles.peleDaVisita} d="M139.7 111.4l7.9-29.4 7.4 1.7-5.5 29.9a5 5 0 0 1-9.8-2.2z" />
      <path className={styles.barraDaManga} d="M108 86c14 3 24 9 31.4 16.8l-5.8 18.4L108 118z" />
      <path className={styles.blusa} d="M108 86c13 2.5 22.5 8 29.2 15.3l-5.8 19.3L108 118z" />
      <MaoAcenando />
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

function MaoAcenando() {
  return (
    <g transform="translate(151.4 82) rotate(15) scale(.76)">
      <path className={styles.aceno} d="M-19-23c1-5 3.6-8.6 6.6-11M18.2-17c2.2-4 2.8-8 2.2-12.6" />
      <circle className={styles.peleDaVisita} r="5.1" />
      <path className={styles.peleDaVisita} d="M-5.1 3C-5.4-2-10-4-10-9v-7h20v8c0 5-4.6 6-4.9 11z" />
      <path className={styles.dedos} d="M-6-5.5c-4-1.5-7-4.5-8.6-9M-6.9-13l-3.9-11M-2.4-13l-1.3-15M2.4-13l1.8-14.2M6.9-12l4.7-9.8" />
      <path className={styles.dobraDaMao} d="M-7.6-5.6c3-.4 5-2.4 5.4-5.4" />
    </g>
  );
}
