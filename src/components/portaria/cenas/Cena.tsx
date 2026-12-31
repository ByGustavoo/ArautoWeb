import type { ReactNode } from 'react';
import styles from './Cenas.module.css';

const LARGURA = 320;
const ALTURA = 176;

export const PE_DO_FUNDO = 180;
export const SOBRA_DO_FUNDO = { esquerda: -240, topo: -400, largura: 800 } as const;

export function Cena({ children }: { children: ReactNode }) {
  return (
    <svg
      className={styles.cena}
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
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
