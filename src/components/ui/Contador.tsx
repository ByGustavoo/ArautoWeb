import { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import campo from './Campo.module.css';
import styles from './Contador.module.css';

interface ContadorProps {
  rotulo: string;
  valor: number;
  minimo: number;
  maximo: number;
  emLinha?: boolean;
  aoMudar: (valor: number) => void;
}

export function Contador({ rotulo, valor, minimo, maximo, emLinha = false, aoMudar }: ContadorProps) {
  const idRotulo = useId();

  return (
    <div className={juntarClasses(campo.campo, emLinha && styles.emLinha)} role="group" aria-labelledby={idRotulo}>
      <span className={campo.rotulo} id={idRotulo}>
        {rotulo}
      </span>
      <div className={styles.contador}>
        <button type="button" aria-label="Diminuir" disabled={valor <= minimo} onClick={() => aoMudar(valor - 1)}>
          <Minus size={16} strokeWidth={2} aria-hidden="true" />
        </button>
        <output aria-live="polite">{valor}</output>
        <button type="button" aria-label="Aumentar" disabled={valor >= maximo} onClick={() => aoMudar(valor + 1)}>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
