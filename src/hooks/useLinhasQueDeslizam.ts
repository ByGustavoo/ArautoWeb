import { useLayoutEffect, useRef } from 'react';

const DURACAO_DO_DESLIZE_MS = 520;
const DURACAO_DA_CHEGADA_MS = 360;
const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function useLinhasQueDeslizam<Lista extends HTMLElement>(chaves: string) {
  const lista = useRef<Lista>(null);
  const topos = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const anteriores = topos.current;
    const linhas = [...(lista.current?.children ?? [])].filter((linha) => linha instanceof HTMLElement);
    topos.current = new Map(linhas.map((linha) => [linha.dataset.chave ?? '', linha.offsetTop]));
    if (anteriores.size === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    linhas.forEach((linha) => {
      const anterior = anteriores.get(linha.dataset.chave ?? '');
      if (anterior === linha.offsetTop) return;
      const nova = anterior === undefined;
      linha.animate(
        [
          { transform: `translateY(${nova ? 14 : anterior - linha.offsetTop}px)`, opacity: nova ? 0 : 0.25 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: nova ? DURACAO_DA_CHEGADA_MS : DURACAO_DO_DESLIZE_MS, easing: CURVA },
      );
    });
  }, [chaves]);

  return lista;
}
