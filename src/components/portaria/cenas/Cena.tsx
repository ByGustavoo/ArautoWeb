import type { ReactNode } from 'react';
import styles from './Cenas.module.css';

export function Cena({ children }: { children: ReactNode }) {
  return (
    <svg
      className={styles.cena}
      viewBox="0 0 260 140"
      preserveAspectRatio="xMidYMax meet"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
