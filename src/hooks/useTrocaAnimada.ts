import { useEffect, useRef, useState } from 'react';

export function useTrocaAnimada<T>(atual: T, chave: string, saidaEmMs: number) {
  const [chaveVisivel, setChaveVisivel] = useState(chave);
  const visivel = useRef(atual);
  const saindo = chave !== chaveVisivel;
  if (!saindo) visivel.current = atual;

  useEffect(() => {
    if (!saindo) return;
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const espera = setTimeout(() => setChaveVisivel(chave), semMovimento ? 0 : saidaEmMs);
    return () => clearTimeout(espera);
  }, [chave, saindo, saidaEmMs]);

  return { visivel: visivel.current, chaveVisivel, saindo };
}
