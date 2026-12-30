import type { ReactNode } from 'react';
import styles from './ListasDaPortaria.module.css';

export function AvisoDaLista({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className={styles.aviso}>
      <strong>{titulo}</strong>
      <span>{texto}</span>
      {acao}
    </div>
  );
}
