import { useEffect, useRef, useState } from 'react';

const PASSO = 50;

export function useListaAosPoucos(total: number, pausada: boolean) {
  const [mostrados, setMostrados] = useState(PASSO);
  const fim = useRef<HTMLDivElement>(null);
  const faltam = mostrados < total;

  useEffect(() => {
    if (!faltam || pausada || !fim.current) return;
    const observador = new IntersectionObserver(([marca]) => {
      if (marca?.isIntersecting) setMostrados((atual) => atual + PASSO);
    });
    observador.observe(fim.current);
    return () => observador.disconnect();
  }, [faltam, pausada, mostrados]);

  return { mostrados, fim };
}
