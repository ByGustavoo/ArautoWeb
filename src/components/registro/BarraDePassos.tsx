import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import type { PassoDaEntrada } from '@/regras/preenchimentoDaEntrada';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './BarraDePassos.module.css';

export const PERGUNTAS = ['Quem é?', 'Para onde vai?', 'Pode entrar?'] as const;
export const PASSOS: PassoDaEntrada[] = [0, 1, 2];

interface BarraDePassosProps {
  atual: PassoDaEntrada;
  respostas: [quemE: ReactNode, paraOnde: ReactNode, podeEntrar: ReactNode];
  terminou?: boolean;
  negada?: boolean;
  aoMudar?: (passo: PassoDaEntrada) => void;
}

export function BarraDePassos({ atual, respostas, terminou = false, negada = false, aoMudar }: BarraDePassosProps) {
  return (
    <ol className={styles.barra} aria-label="Passos do registro">
      {PASSOS.map((passo) => {
        const respondido = terminou || passo < atual;
        const aqui = !terminou && passo === atual;
        const recusado = terminou && negada && passo === 2;
        const Marca = recusado ? X : Check;
        const conteudo = (
          <>
            <span className={juntarClasses(styles.numero, respondido && styles.feito, recusado && styles.recusado)}>
              {respondido ? <Marca size={20} strokeWidth={2.5} aria-hidden="true" /> : passo + 1}
            </span>
            <span className={styles.textos}>
              <span className={respondido ? styles.apoio : styles.principal}>{PERGUNTAS[passo]}</span>
              <span className={respondido ? styles.principal : styles.apoio}>
                {respondido ? respostas[passo] : aqui ? 'Você está aqui' : 'Depois'}
              </span>
            </span>
          </>
        );
        return (
          <li
            key={passo}
            className={juntarClasses(styles.passo, aqui && styles.aqui, !respondido && !aqui && styles.depois)}
            aria-current={aqui ? 'step' : undefined}
            data-fixo
          >
            {respondido && !terminou && aoMudar ? (
              <button type="button" className={styles.celula} onClick={() => aoMudar(passo)}>
                {conteudo}
                <span className={styles.mudar}>Mudar</span>
              </button>
            ) : (
              <div className={styles.celula}>{conteudo}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
