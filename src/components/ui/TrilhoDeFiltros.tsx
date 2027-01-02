import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import { CURVA_DE_SAIDA, semMovimento } from '@/utils/movimento';
import styles from './TrilhoDeFiltros.module.css';

const DURACAO_MS = 340;

export interface OpcaoDeFiltro<T extends string> {
  valor: T;
  rotulo: string;
  icone: LucideIcon;
  tom?: string;
}

interface TrilhoDeFiltrosProps<T extends string> {
  opcoes: OpcaoDeFiltro<T>[];
  filtro: T;
  contar: (valor: T) => ReactNode;
  aoMudar: (valor: T) => void;
}

export function TrilhoDeFiltros<T extends string>({ opcoes, filtro, contar, aoMudar }: TrilhoDeFiltrosProps<T>) {
  const marca = useRef<HTMLElement>(null);
  const partida = useRef<DOMRect | null>(null);

  useLayoutEffect(() => {
    const de = partida.current;
    partida.current = null;
    if (!de || !marca.current || semMovimento()) return;
    const ate = marca.current.getBoundingClientRect();
    const animacao = marca.current.animate(
      [
        { transform: `translate(${de.left - ate.left}px, ${de.top - ate.top}px)`, width: `${de.width}px` },
        { transform: 'none', width: `${ate.width}px` },
      ],
      { duration: DURACAO_MS, easing: CURVA_DE_SAIDA },
    );
    return () => animacao.cancel();
  }, [filtro]);

  const escolher = (valor: T) => {
    if (valor === filtro) return;
    partida.current = marca.current?.getBoundingClientRect() ?? null;
    aoMudar(valor);
  };

  return (
    <div className={styles.trilho} role="group" aria-label="Mostrar" data-bloco>
      {opcoes.map(({ valor, rotulo, icone: Icone, tom }) => (
        <button
          key={valor}
          type="button"
          className={juntarClasses(styles.opcao, tom)}
          aria-pressed={filtro === valor}
          onClick={() => escolher(valor)}
        >
          {filtro === valor ? <i ref={marca} className={styles.marca} aria-hidden="true" /> : null}
          <Icone size={18} strokeWidth={2} aria-hidden="true" />
          {rotulo} <b>{contar(valor)}</b>
        </button>
      ))}
    </div>
  );
}
