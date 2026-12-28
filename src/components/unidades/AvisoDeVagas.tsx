import { TriangleAlert } from 'lucide-react';
import styles from './Unidades.module.css';

export function AvisoDeVagas({ texto }: { texto: string | null }) {
  return (
    <div className={styles.avisoDeVagas} role="status">
      {texto ? (
        <>
          <TriangleAlert size={16} strokeWidth={2} aria-hidden="true" />
          <span>{texto} Dá para salvar mesmo assim.</span>
        </>
      ) : null}
    </div>
  );
}
