import { useLayoutEffect, useRef } from 'react';

const REVELAVEIS = 'li, tbody tr, [role="row"], [data-revela], [data-revela-dentro] > *';
const FIXOS = '[role="radiogroup"], [role="tablist"], [data-fixo]';
const PASSO_MS = 35;
const MAXIMO_EM_ORDEM = 12;
const DURACAO_MS = 380;
const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function useRevelacao<Area extends HTMLElement>(pronto = true) {
  const area = useRef<Area>(null);

  useLayoutEffect(() => {
    const raiz = area.current;
    if (!pronto || !raiz || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ordens = new Map<Element, number>();
    const animacoes = [...raiz.querySelectorAll<HTMLElement>(REVELAVEIS)]
      .filter((peca) => !peca.matches(FIXOS) && !peca.parentElement?.closest(REVELAVEIS))
      .filter((peca) => peca.getBoundingClientRect().top < window.innerHeight)
      .map((peca) => {
        const grupo = peca.closest('section, form, aside') ?? raiz;
        const ordem = ordens.get(grupo) ?? 0;
        ordens.set(grupo, ordem + 1);
        return peca.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
          duration: DURACAO_MS,
          delay: Math.min(ordem, MAXIMO_EM_ORDEM) * PASSO_MS,
          easing: CURVA,
          fill: 'backwards',
        });
      });
    return () => animacoes.forEach((animacao) => animacao.cancel());
  }, [pronto]);

  return area;
}
