import type { CSSProperties } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './CeuDaMaquete.module.css';

const GRUPOS_DE_ESTRELAS = 6;
const ESTRELAS_POR_GRUPO = 18;

function criarSorteio(semente: number) {
  let atual = semente;
  return () => {
    atual = (atual * 16807) % 2147483647;
    return atual / 2147483647;
  };
}

const sortear = criarSorteio(77);

const CONSTELACOES = Array.from({ length: GRUPOS_DE_ESTRELAS }, () =>
  Array.from({ length: ESTRELAS_POR_GRUPO }, () => ({
    x: `${(sortear() * 100).toFixed(2)}%`,
    y: `${(sortear() ** 1.5 * 74).toFixed(2)}%`,
    raio: (0.6 + sortear() ** 3 * 1.5).toFixed(2),
  })),
);

function Nuvem({ className }: { className?: string }) {
  return (
    <svg className={juntarClasses(styles.nuvem, className)} viewBox="0 0 220 80" focusable="false">
      <path d="M32 74a24 24 0 0 1 2-48 38 38 0 0 1 70-8 30 30 0 0 1 48 14 22 22 0 0 1 36 12 15 15 0 0 1 2 30z" />
    </svg>
  );
}

export function CeuDaMaquete() {
  return (
    <div className={styles.ceu}>
      <div className={styles.noite}>
        {CONSTELACOES.map((estrelas, grupo) => (
          <svg key={grupo} className={styles.estrelas} style={{ '--grupo': grupo } as CSSProperties} focusable="false">
            {estrelas.map(({ x, y, raio }) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={raio} />
            ))}
          </svg>
        ))}
        <span className={styles.cadente} />
        <svg className={juntarClasses(styles.astro, styles.lua)} viewBox="-60 -60 120 120" focusable="false">
          <circle r="34" fill="#f4f1de" />
          <path d="M-34 0a34 34 0 0 0 46 32a40 40 0 0 1 -34 -58a34 34 0 0 0 -12 26z" fill="#d9d6c6" opacity=".55" />
          <circle cx="10" cy="-10" r="6.5" fill="#d5d1bd" />
          <circle cx="-8" cy="8" r="4.5" fill="#d5d1bd" />
          <circle cx="16" cy="12" r="3.4" fill="#d5d1bd" />
          <circle cx="-6" cy="-16" r="2.6" fill="#d5d1bd" />
        </svg>
      </div>
      <div className={styles.dia}>
        <svg className={juntarClasses(styles.astro, styles.sol)} viewBox="-60 -60 120 120" focusable="false">
          <circle r="30" fill="#ffd257" />
          <circle cx="-7" cy="-8" r="19" fill="#ffe08a" />
        </svg>
        <svg className={styles.passaros} viewBox="0 0 120 50" focusable="false">
          <path d="M8 20q8 -9 14 0q6 -9 14 0M44 8q7 -8 12 0q5 -8 12 0M54 34q7 -8 12 0q5 -8 12 0" />
        </svg>
      </div>
      <Nuvem className={styles.media} />
      <Nuvem className={styles.pequena} />
      <Nuvem className={styles.grande} />
    </div>
  );
}
