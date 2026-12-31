import { useEffect, useRef, useState } from 'react';

const QUASE_INTEIRO = 0.9;

export function useTemMaisAbaixo<Lista extends HTMLElement>(ultimo: string | number | undefined) {
  const lista = useRef<Lista>(null);
  const [temMais, setTemMais] = useState(false);

  useEffect(() => {
    const fim = lista.current?.lastElementChild;
    if (!fim) {
      setTemMais(false);
      return;
    }
    const observador = new IntersectionObserver(
      (registros) => setTemMais((registros.at(-1)?.intersectionRatio ?? 1) < QUASE_INTEIRO),
      { root: lista.current, threshold: [0, QUASE_INTEIRO] },
    );
    observador.observe(fim);
    return () => observador.disconnect();
  }, [ultimo]);

  return { lista, temMais };
}
