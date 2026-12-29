import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ItemNavegacao } from '@/constants/navegacao';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './QuadroDeChaves.module.css';

const CORES = ['#2b4ee6', '#168a5b', '#c2415c', '#7a4fd0', '#b8600f', '#0f7f9c'];
const LIMITE_DE_CHAVES_GRANDES = 6;

interface QuadroDeChavesProps {
  telas: ItemNavegacao[];
  parada: string;
}

export function QuadroDeChaves({ telas, parada }: QuadroDeChavesProps) {
  const estaNoMenu = telas.some(({ rotulo }) => rotulo === parada);
  const total = telas.length + (estaNoMenu ? 0 : 1);

  return (
    <nav className={styles.quadro} aria-label="Outras telas">
      <ul className={juntarClasses(styles.ganchos, total > LIMITE_DE_CHAVES_GRANDES && styles.muitos)}>
        {telas.map(({ rotulo, icone, destino }, indice) => {
          const cor = CORES[indice % CORES.length];
          return (
            <li key={destino} style={{ '--indice': indice, '--cor': cor } as CSSProperties}>
              {rotulo === parada ? (
                <GanchoVazio rotulo={rotulo} icone={icone} />
              ) : (
                <Link className={styles.gancho} to={destino}>
                  <DesenhoDaChave icone={icone} />
                  <strong>{rotulo}</strong>
                  <small aria-hidden="true">Abrir</small>
                </Link>
              )}
            </li>
          );
        })}
        {estaNoMenu ? null : (
          <li style={{ '--cor': CORES[telas.length % CORES.length] } as CSSProperties}>
            <GanchoVazio rotulo={parada} />
          </li>
        )}
      </ul>
    </nav>
  );
}

function GanchoVazio({ rotulo, icone }: { rotulo: string; icone?: LucideIcon }) {
  return (
    <div className={juntarClasses(styles.gancho, styles.vazio)}>
      <DesenhoDaChave icone={icone} caiu />
      <strong>{rotulo}</strong>
      <small>Fora do ar</small>
    </div>
  );
}

function DesenhoDaChave({ icone: Icone, caiu = false }: { icone?: LucideIcon; caiu?: boolean }) {
  return (
    <svg className={styles.desenho} viewBox="0 0 96 186" aria-hidden="true" focusable="false">
      {caiu ? (
        <g className={styles.contorno}>
          <circle cx="48" cy="70" r="22" />
          <path d="M43 92v82l5 7 5-7v-12h10v-9H53v-8h14v-9H53V92" />
        </g>
      ) : null}
      <path className={styles.metal} d="M48 0v10a7 7 0 1 1-9 7" />
      <g className={caiu ? styles.chaveQueCaiu : styles.chave}>
        <circle className={styles.argola} cx="48" cy="38" r="15" />
        <g className={styles.lamina} transform="rotate(9 48 50)">
          <circle cx="48" cy="70" r="20" />
          <path d="M43 90h10v84l-5 7-5-7zM53 136h14v9H53zM53 153h10v9H53z" />
        </g>
        <g transform="rotate(-16 48 50)">
          <rect className={styles.etiqueta} x="14" y="56" width="40" height="62" rx="9" />
          <circle className={styles.furo} cx="34" cy="65" r="3.5" />
          {Icone ? <Icone x={23} y={80} size={22} strokeWidth={2} color="#ffffff" /> : null}
        </g>
      </g>
    </svg>
  );
}
