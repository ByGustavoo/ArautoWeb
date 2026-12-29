import { useId } from 'react';
import styles from './Cancela.module.css';
import { Listras, Poste, Rua } from './PecasDaCancela';

function Cone({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 216) scale(1.15)`}>
      <g className={styles.cone}>
        <path className={styles.laranja} d="M-7-46h14l13 42h-40z" />
        <path className={styles.branco} d="M-11.5-32h23l4 12h-31z" />
        <rect className={styles.baseDoCone} x="-28" y="-5" width="56" height="8" rx="3" />
      </g>
    </g>
  );
}

export function CancelaQuebrada() {
  const listras = useId();

  return (
    <div className={styles.cena}>
      <svg className={styles.desenho} viewBox="0 0 620 262" focusable="false">
        <Listras id={listras} />
        <Rua />
        <g className={styles.letreiro}>
          <rect className={styles.painel} x="196" y="50" width="230" height="58" rx="10" />
          <text className={styles.foraDoAr} x="311" y="87">
            FORA DO AR
          </text>
        </g>
        <Poste className={styles.alarme} />
        <g className={styles.pontaPresa}>
          <rect className={styles.contorno} x="330" y="140" width="146" height="14" rx="4" fill={`url(#${listras})`} />
          <path className={styles.lasca} d="M330 139l-9 6 7 4-8 6" />
        </g>
        <g className={styles.pontaCaida}>
          <rect className={styles.contorno} x="-75" y="-7" width="150" height="14" rx="4" fill={`url(#${listras})`} />
        </g>
        <Cone x={120} />
        <Cone x={406} />
      </svg>
    </div>
  );
}
