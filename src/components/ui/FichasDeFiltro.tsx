import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import { Ficha } from './Ficha';
import styles from './FichasDeFiltro.module.css';

export interface OpcaoDeFiltro<T extends string> {
  valor: T;
  rotulo: string;
  tom?: string;
}

interface FichasDeFiltroProps<T extends string> {
  opcoes: OpcaoDeFiltro<T>[];
  filtro: T;
  contar: (valor: T) => ReactNode;
  aoMudar: (valor: T) => void;
}

export function FichasDeFiltro<T extends string>({ opcoes, filtro, contar, aoMudar }: FichasDeFiltroProps<T>) {
  return (
    <div className={styles.fichas} role="group" aria-label="Mostrar">
      {opcoes.map(({ valor, rotulo, tom }) => (
        <Ficha
          key={valor}
          rotulo={
            <>
              {tom && filtro !== valor ? <i className={juntarClasses(styles.ponto, tom)} aria-hidden="true" /> : null}
              {rotulo} <b>{contar(valor)}</b>
            </>
          }
          marcada={filtro === valor}
          aoClicar={() => aoMudar(valor)}
        />
      ))}
    </div>
  );
}
