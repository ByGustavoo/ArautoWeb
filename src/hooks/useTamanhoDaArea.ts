import { useLayoutEffect, useRef, useState } from 'react';
import type { TamanhoDaArea } from '@/regras/cartoesDaLista';

export function useTamanhoDaArea<Area extends HTMLElement>(medir: boolean) {
  const area = useRef<Area>(null);
  const [tamanho, setTamanho] = useState<TamanhoDaArea | null>(null);

  useLayoutEffect(() => {
    const peca = area.current;
    if (!medir || !peca) {
      setTamanho(null);
      return;
    }
    const guardar = () => {
      const { clientWidth: largura, clientHeight: altura } = peca;
      setTamanho((atual) => (atual?.largura === largura && atual.altura === altura ? atual : { largura, altura }));
    };
    guardar();
    const observador = new ResizeObserver(guardar);
    observador.observe(peca);
    return () => observador.disconnect();
  }, [medir]);

  return { area, tamanho };
}
