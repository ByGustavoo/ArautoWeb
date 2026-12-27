import { useEffect, useRef, useState } from 'react';
import type { FocusEvent } from 'react';

export function usePainelFlutuante() {
  const [aberto, setAberto] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    painel.current?.focus({ preventScroll: true });

    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    const aoApertar = (evento: PointerEvent) => {
      if (evento.target instanceof Node && !area.current?.contains(evento.target)) setAberto(false);
    };
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('pointerdown', aoApertar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('pointerdown', aoApertar);
    };
  }, [aberto]);

  const aoSairDoFoco = (evento: FocusEvent<HTMLDivElement>) => {
    const destino = evento.relatedTarget;
    if (destino instanceof Node && !evento.currentTarget.contains(destino)) setAberto(false);
  };

  return {
    aberto,
    area,
    botao,
    painel,
    aoSairDoFoco,
    alternar: () => setAberto((atual) => !atual),
    fechar: () => setAberto(false),
  };
}
