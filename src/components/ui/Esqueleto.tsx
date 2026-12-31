import type { CSSProperties, ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Esqueleto.module.css';

export const CLASSE_DO_OSSO = styles.osso;

const SEM_INTERACAO = { inert: '' } as object;

interface EsqueletoProps {
  anunciado?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Esqueleto({ anunciado = false, className, style, children }: EsqueletoProps) {
  return (
    <>
      {anunciado ? null : (
        <p className="visually-hidden" role="status">
          Carregando…
        </p>
      )}
      <div className={className} style={style} aria-hidden="true" {...SEM_INTERACAO}>
        {children}
      </div>
    </>
  );
}

interface OssoProps {
  largura?: number | string;
  altura?: number | string;
  className?: string;
}

export function Osso({ largura, altura, className }: OssoProps) {
  return (
    <span
      data-osso
      className={juntarClasses(styles.osso, altura !== undefined && styles.bloco, className)}
      style={{ width: largura, height: altura }}
    />
  );
}
