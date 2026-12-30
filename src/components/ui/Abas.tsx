import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import styles from './Abas.module.css';

interface Aba<T extends string> {
  valor: T;
  rotulo: string;
  total?: ReactNode;
}

interface AbasProps<T extends string> {
  rotulo: string;
  abas: Aba<T>[];
  valor: T;
  idPainel: string;
  aoMudar: (valor: T) => void;
}

export function Abas<T extends string>({ rotulo, abas, valor, idPainel, aoMudar }: AbasProps<T>) {
  const grupo = useRef<HTMLDivElement>(null);

  const aoTeclar = (evento: KeyboardEvent) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    const proxima = (abas.findIndex((aba) => aba.valor === valor) + passo + abas.length) % abas.length;
    const aba = abas[proxima];
    if (!aba) return;
    aoMudar(aba.valor);
    grupo.current?.querySelectorAll<HTMLElement>('[role="tab"]')[proxima]?.focus();
  };

  return (
    <div ref={grupo} className={styles.abas} role="tablist" aria-label={rotulo} onKeyDown={aoTeclar}>
      {abas.map((aba) => (
        <button
          key={aba.valor}
          type="button"
          role="tab"
          className={styles.aba}
          aria-selected={aba.valor === valor}
          aria-controls={idPainel}
          tabIndex={aba.valor === valor ? 0 : -1}
          onClick={() => aoMudar(aba.valor)}
        >
          {aba.rotulo}
          {aba.total === undefined ? null : <span>{aba.total}</span>}
        </button>
      ))}
    </div>
  );
}
