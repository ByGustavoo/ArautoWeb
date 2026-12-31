import { useEffect } from 'react';
import type { RefObject } from 'react';

const OUTRO_USO_DO_TECLADO =
  'input, textarea, select, [contenteditable], dialog, [role="dialog"], [role="menu"], [role="listbox"]';

export function useDigitarSemClicar(campo: RefObject<HTMLInputElement>) {
  useEffect(() => {
    const levarAoCampo = ({ key, ctrlKey, altKey, metaKey, target }: KeyboardEvent) => {
      const comecouAEscrever = /^[\p{L}\p{N}]$/u.test(key) && !ctrlKey && !altKey && !metaKey;
      const ocupado = target instanceof Element && target.closest(OUTRO_USO_DO_TECLADO);
      if (comecouAEscrever && !ocupado) campo.current?.focus();
    };
    window.addEventListener('keydown', levarAoCampo);
    return () => window.removeEventListener('keydown', levarAoCampo);
  }, [campo]);
}
