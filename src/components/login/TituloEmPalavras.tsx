import { Fragment } from 'react';
import type { CSSProperties } from 'react';
import styles from './TituloEmPalavras.module.css';

export function TituloEmPalavras({ texto }: { texto: string }) {
  return texto.split(' ').map((palavra, indice) => (
    <Fragment key={palavra}>
      {indice > 0 ? ' ' : null}
      <span className={styles.palavra}>
        <span className={styles.interna} style={{ '--i': indice } as CSSProperties}>
          {palavra}
        </span>
      </span>
    </Fragment>
  ));
}
