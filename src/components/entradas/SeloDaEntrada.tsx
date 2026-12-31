import { Ban, Undo2 } from 'lucide-react';
import type { SituacaoDaEntrada } from '@/types/dto/entradas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './SeloDaEntrada.module.css';

export function SeloDaEntrada({ situacao }: { situacao: SituacaoDaEntrada }) {
  if (situacao === 'REGISTRADA') return null;
  const negada = situacao === 'NEGADA';
  const Icone = negada ? Ban : Undo2;
  return (
    <span className={juntarClasses(styles.selo, negada && styles.negada)}>
      <Icone size={14} strokeWidth={2} aria-hidden="true" />
      {negada ? 'Não entrou' : 'Por engano'}
    </span>
  );
}
