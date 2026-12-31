import { Cena } from './Cena';
import styles from './Cenas.module.css';

export function CenaEntregador() {
  return (
    <Cena>
      <path className={styles.detalheDoFundo} opacity="0.55" d="M-60 140V92h26V70h30v22h20V54h34v86zM150 140V60h30V44h34v96zM222 140V78h28v-18h70v80z" />
      <path className={styles.vento} d="M4 58h22M12 76h16M2 96h20" />
      <circle className={styles.pneu} cx="80" cy="120" r="20" />
      <circle className={styles.aro} cx="80" cy="120" r="11" />
      <circle className={styles.pneu} cx="80" cy="120" r="3.5" />
      <circle className={styles.pneu} cx="206" cy="120" r="20" />
      <circle className={styles.aro} cx="206" cy="120" r="11" />
      <circle className={styles.pneu} cx="206" cy="120" r="3.5" />
      <path className={styles.metal} d="M192 62l13 57" />
      <path className={styles.moto} d="M54 112c0-18 10-28 28-28h46c8 0 12 5 13 12l2 8h22c6 0 9-3 11-9l12-38c1-3 9-3 10 1l6 30c-12 2-20 8-24 20-1 5-4 8-10 8h-68c0-14-9-22-22-22s-24 6-26 18z" />
      <path className={styles.carenagem} d="M143 104h22c6 0 9-3 11-9l5-15 4 9c-3 5-5 11-6 19-1 5-4 8-10 8h-24z" />
      <path className={styles.carenagem} d="M186 100c4-12 14-17 26-15 9 2 15 8 17 16-12-6-28-7-43-1z" />
      <path className={styles.farol} d="M194 58h8a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5h-6z" />
      <path className={styles.luzDoFarol} d="M210 58l34-10v36l-34-14z" />
      <path className={styles.metal} d="M192 60l-9-14h-9" />
      <path className={styles.banco} d="M72 84a6 6 0 0 1 6-8h46a7 7 0 0 1 7 8z" />
      <path className={styles.metal} d="M44 82h34" />
      <rect className={styles.bau} x="30" y="30" width="50" height="50" rx="7" />
      <path className={styles.tampaDoBau} d="M30 37a7 7 0 0 1 7-7h36a7 7 0 0 1 7 7v7H30z" />
      <path className={styles.simbolo} d="M55 51c-6 0-9 4-9 8 0 6 9 14 9 14s9-8 9-14c0-4-3-8-9-8z" />
      <circle className={styles.bau} cx="55" cy="59" r="3.4" />
      <path className={styles.calca} d="M112 76l34 8-2 22" />
      <path className={styles.sapato} d="M136 104h12c6 0 10 3 11 8h-23z" />
      <path className={styles.jaqueta} d="M98 82c0-20 6-36 20-40 12-3 20 4 19 14l-5 26z" />
      <path className={styles.faixa} d="M101 64l33 3-1 7-34-3z" />
      <path className={styles.mangaDaJaqueta} d="M126 52l18 16 28-18" />
      <path className={styles.luva} d="M170 50l6-3" />
      <path className={styles.rostoDoEntregador} d="M122 28h20v10c0 5-4 8-9 8h-11z" />
      <path className={styles.capacete} d="M108 28c0-13 9-22 21-22 11 0 19 7 20 17l-23 3-2 16h-8c-5-3-8-8-8-14z" />
      <path className={styles.viseira} d="M125 17c9-3 18-2 24 2 2 5 2 9 1 13-9 2-18 2-25 0-2-5-2-10 0-15z" />
      <path className={styles.reflexo} d="M132 20l-3 8" />
    </Cena>
  );
}
