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

export function ListaCarregando({ linhas }: { linhas: number }) {
  return (
    <div className={styles.carregando} role="status">
      <span className="visually-hidden">Carregando…</span>
      {Array.from({ length: linhas }, (_, indice) => (
        <div key={indice} className={styles.linha}>
          <span className={styles.barra} style={{ width: `${30 + ((indice * 17) % 25)}%` }} />
        </div>
      ))}
    </div>
  );
}
