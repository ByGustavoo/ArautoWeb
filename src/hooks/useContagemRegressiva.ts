import { useEffect, useState } from 'react';

const INTERVALO_MS = 250;

const segundosAte = (fim: number | null) => (fim === null ? 0 : Math.max(0, Math.ceil((fim - Date.now()) / 1000)));

export function useContagemRegressiva(fim: number | null): number {
  const [, setFalta] = useState(0);

  useEffect(() => {
    if (fim === null) return;
    const relogio = window.setInterval(() => {
      const falta = segundosAte(fim);
      setFalta(falta);
      if (falta === 0) window.clearInterval(relogio);
    }, INTERVALO_MS);
    return () => window.clearInterval(relogio);
  }, [fim]);

  return segundosAte(fim);
}
