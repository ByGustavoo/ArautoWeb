import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

const SUAVIDADE = 0.09;
const DIFERENCA_IMPERCEPTIVEL = 0.001;
const DISTANCIA_DA_JANELA = 10;

export interface JanelaApontada {
  unidade: string;
  x: number;
  y: number;
  visivel: boolean;
}

const limitar = (valor: number) => Math.max(-1, Math.min(1, valor));

export function useMaqueteQueAcompanhaMouse(quadro: RefObject<HTMLElement>): JanelaApontada {
  const [apontada, setApontada] = useState<JanelaApontada>({ unidade: '', x: 0, y: 0, visivel: false });

  useEffect(() => {
    const area = quadro.current;
    if (!area || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const alvo = { x: 0, y: 0 };
    const atual = { x: 0, y: 0 };
    let pedido = 0;
    let tocada: Element | null = null;

    const seguir = () => {
      atual.x += (alvo.x - atual.x) * SUAVIDADE;
      atual.y += (alvo.y - atual.y) * SUAVIDADE;
      const chegou = Math.hypot(alvo.x - atual.x, alvo.y - atual.y) < DIFERENCA_IMPERCEPTIVEL;
      area.style.setProperty('--mouse-x', atual.x.toFixed(4));
      area.style.setProperty('--mouse-y', atual.y.toFixed(4));
      pedido = chegou ? 0 : requestAnimationFrame(seguir);
    };

    const inclinarPara = (x: number, y: number) => {
      if (semMovimento.matches) return;
      alvo.x = limitar(x);
      alvo.y = limitar(y);
      if (!pedido) pedido = requestAnimationFrame(seguir);
    };

    const apontar = (janela: Element | null) => {
      if (janela === tocada) return;
      tocada?.classList.remove('tocada');
      janela?.classList.add('tocada');
      tocada = janela;
      if (!janela) {
        setApontada((anterior) => ({ ...anterior, visivel: false }));
        return;
      }
      const limites = area.getBoundingClientRect();
      const caixa = janela.getBoundingClientRect();
      setApontada({
        unidade: janela.getAttribute('data-unidade') ?? '',
        x: caixa.x + caixa.width / 2 - limites.x,
        y: caixa.y - DISTANCIA_DA_JANELA - limites.y,
        visivel: true,
      });
    };

    const descansar = () => {
      inclinarPara(0, 0);
      apontar(null);
    };

    const mover = ({ clientX, clientY, target }: PointerEvent) => {
      const limites = area.getBoundingClientRect();
      if (clientX < limites.left || clientX >= limites.right) {
        descansar();
        return;
      }
      inclinarPara(((clientX - limites.x) / limites.width) * 2 - 1, ((clientY - limites.y) / limites.height) * 2 - 1);
      apontar(target instanceof Element ? target.closest('.janela[data-unidade]') : null);
    };

    window.addEventListener('pointermove', mover);
    document.documentElement.addEventListener('pointerleave', descansar);
    return () => {
      window.removeEventListener('pointermove', mover);
      document.documentElement.removeEventListener('pointerleave', descansar);
      cancelAnimationFrame(pedido);
      tocada?.classList.remove('tocada');
    };
  }, [quadro]);

  return apontada;
}
