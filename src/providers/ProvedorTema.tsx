import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CHAVE_TEMA } from '@/constants/aplicacao';

export type Tema = 'light' | 'dark';

interface ValorContextoTema {
  tema: Tema;
  alternarTema: () => void;
}

const ContextoTema = createContext<ValorContextoTema | null>(null);

function lerTemaSalvo(): Tema {
  try {
    return window.localStorage.getItem(CHAVE_TEMA) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function salvarTema(tema: Tema): void {
  try {
    window.localStorage.setItem(CHAVE_TEMA, tema);
  } catch {
    return;
  }
}

export function ProvedorTema({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(lerTemaSalvo);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = tema;
    const barra = window.getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', barra);
  }, [tema]);

  const alternarTema = useCallback(() => {
    const proximo = tema === 'dark' ? 'light' : 'dark';
    setTema(proximo);
    salvarTema(proximo);
  }, [tema]);

  const valor = useMemo<ValorContextoTema>(() => ({ tema, alternarTema }), [tema, alternarTema]);

  return <ContextoTema.Provider value={valor}>{children}</ContextoTema.Provider>;
}

export function useTema(): ValorContextoTema {
  const contexto = useContext(ContextoTema);
  if (!contexto) throw new Error('useTema precisa estar dentro de <ProvedorTema>.');
  return contexto;
}
