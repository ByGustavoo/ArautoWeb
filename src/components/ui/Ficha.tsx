import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import styles from './Ficha.module.css';

interface FichaProps {
  rotulo: ReactNode;
  marcada: boolean;
  aoClicar: () => void;
}

export function Ficha({ rotulo, marcada, aoClicar }: FichaProps) {
  return (
    <button type="button" className={styles.ficha} aria-pressed={marcada} onClick={aoClicar}>
      {marcada ? <Check size={15} strokeWidth={2} aria-hidden="true" /> : null}
      {rotulo}
    </button>
  );
}
