import { useId } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Alternador.module.css';

interface OpcaoDoAlternador<T extends string> {
  valor: T;
  rotulo: string;
  icone?: LucideIcon;
  total?: ReactNode;
  tom?: 'negativo';
}

interface AlternadorProps<T extends string> {
  rotulo: string;
  opcoes: OpcaoDoAlternador<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
}

export function Alternador<T extends string>({ rotulo, opcoes, valor, aoMudar }: AlternadorProps<T>) {
  const grupo = useId();

  return (
    <div className={styles.alternador} role="radiogroup" aria-label={rotulo}>
      {opcoes.map(({ valor: opcao, rotulo: texto, icone: Icone, total, tom }) => (
        <label key={opcao} className={juntarClasses(styles.opcao, tom && styles[tom])}>
          <input type="radio" name={grupo} checked={opcao === valor} onChange={() => aoMudar(opcao)} />
          {Icone ? <Icone size={17} strokeWidth={2} aria-hidden="true" /> : null}
          {texto}
          {total === undefined ? null : <span className={styles.total}>{total}</span>}
        </label>
      ))}
    </div>
  );
}
