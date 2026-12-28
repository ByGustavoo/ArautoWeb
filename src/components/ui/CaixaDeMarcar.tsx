import { Check } from 'lucide-react';
import styles from './CaixaDeMarcar.module.css';

interface CaixaDeMarcarProps {
  id: string;
  rotulo: string;
  marcada: boolean;
  aoMudar: () => void;
}

export function CaixaDeMarcar({ id, rotulo, marcada, aoMudar }: CaixaDeMarcarProps) {
  return (
    <span className={styles.caixa}>
      <input id={id} type="checkbox" aria-label={rotulo} checked={marcada} onChange={aoMudar} />
      <Check size={17} strokeWidth={3} aria-hidden="true" />
    </span>
  );
}
