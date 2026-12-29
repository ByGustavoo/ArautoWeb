import { useCallback, useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { NOME_APLICACAO, SLOGAN_APLICACAO } from '@/constants/aplicacao';
import { SimboloMarca } from './SimboloMarca';
import styles from './MarcaAplicacao.module.css';

const LETRAS_DO_NOME = [...NOME_APLICACAO];

function ordemDaLetra(indice: number): CSSProperties {
  return { '--i': indice, '--ordem-entrada': LETRAS_DO_NOME.length - 1 - indice } as CSSProperties;
}

export function MarcaAplicacao() {
  const simbolo = useRef<HTMLSpanElement>(null);
  const nome = useRef<HTMLSpanElement>(null);

  const medirDistanciaAteALogo = useCallback(() => {
    const areaDoSimbolo = simbolo.current?.getBoundingClientRect();
    const areaDoNome = nome.current?.getBoundingClientRect();
    if (!areaDoSimbolo || !areaDoNome) return;
    const centro = areaDoSimbolo.left + areaDoSimbolo.width / 2;
    const meio = areaDoSimbolo.top + areaDoSimbolo.height / 2;
    nome.current?.style.setProperty('--dy', `${(meio - areaDoNome.top - areaDoNome.height / 2).toFixed(1)}px`);
    nome.current?.querySelectorAll<HTMLElement>(`.${styles.letra}`).forEach((letra) => {
      const centroDaLetra = areaDoNome.left + letra.offsetLeft + letra.offsetWidth / 2;
      letra.style.setProperty('--dx', `${(centro - centroDaLetra).toFixed(1)}px`);
    });
  }, []);

  useLayoutEffect(() => {
    medirDistanciaAteALogo();
    void document.fonts.ready.then(medirDistanciaAteALogo);
    window.addEventListener('resize', medirDistanciaAteALogo);
    return () => window.removeEventListener('resize', medirDistanciaAteALogo);
  }, [medirDistanciaAteALogo]);

  return (
    <div className={styles.marca}>
      <span ref={simbolo} className={styles.simbolo}>
        <SimboloMarca tamanho={62} className="marca-em-transicao" />
      </span>
      <div className={styles.texto}>
        <span ref={nome} className={styles.nome}>
          <span className="visually-hidden">{NOME_APLICACAO}</span>
          {LETRAS_DO_NOME.map((letra, indice) => (
            <span key={`${letra}-${indice}`} className={styles.letra} style={ordemDaLetra(indice)} aria-hidden="true">
              {letra}
            </span>
          ))}
        </span>
        <span className={styles.slogan}>{SLOGAN_APLICACAO}</span>
      </div>
    </div>
  );
}
