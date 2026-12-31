import styles from './Cenas.module.css';

interface RostoProps {
  x: number;
  y: number;
  escala?: number;
}

export function Rosto({ x, y, escala = 1 }: RostoProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <circle className={styles.olho} cx="-6" cy="0" r="1.9" />
      <circle className={styles.olho} cx="6" cy="0" r="1.9" />
      <path className={styles.boca} d="M-5 7.5q5 4.5 10 0" />
      <circle className={styles.bochecha} cx="-10" cy="5.5" r="2.8" />
      <circle className={styles.bochecha} cx="10" cy="5.5" r="2.8" />
    </g>
  );
}
