import { useState } from 'react';
import type { CSSProperties } from 'react';
import { DURACAO_DA_CONTAGEM_MS, quadrosDaContagem } from '@/utils/contagem';
import { formatarNumero } from '@/utils/formatarNumero';
import styles from './NumeroEmContagem.module.css';

interface NumeroEmContagemProps {
  valor: number;
  atraso?: number;
}

export function NumeroEmContagem({ valor, atraso = 0 }: NumeroEmContagemProps) {
  const [trecho, setTrecho] = useState({ de: 0, ate: valor, contando: valor !== 0 });
  if (trecho.ate !== valor) setTrecho({ de: trecho.ate, ate: valor, contando: true });

  const texto = formatarNumero(valor);
  if (!trecho.contando) return <span data-bloco className={styles.janela}>{texto}</span>;

  const quadros = quadrosDaContagem(trecho.de, trecho.ate);
  const encurtando = formatarNumero(trecho.de).length > texto.length;
  return (
    <span data-bloco className={styles.janela} data-encurtando={encurtando || undefined}>
      <span className="visually-hidden">{texto}</span>
      <span className={styles.lugar} aria-hidden="true">
        {texto}
      </span>
      <span
        key={`${trecho.de}-${trecho.ate}`}
        className={styles.tira}
        style={
          {
            '--ultimo': quadros.length - 1,
            '--duracao': `${DURACAO_DA_CONTAGEM_MS}ms`,
            '--atraso': `${atraso}ms`,
          } as CSSProperties
        }
        aria-hidden="true"
        onAnimationEnd={() => setTrecho((atual) => ({ ...atual, contando: false }))}
      >
        {quadros.map(formatarNumero).join('\n')}
      </span>
    </span>
  );
}
