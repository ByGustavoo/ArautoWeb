import { createContext, useContext } from 'react';

export interface EsqueletoDaTela {
  registrar: () => void;
  liberar: () => void;
  estaCoberta: () => boolean;
}

export const ContextoEsqueletoDaTela = createContext<EsqueletoDaTela>({
  registrar: () => undefined,
  liberar: () => undefined,
  estaCoberta: () => false,
});

export function useEsqueletoDaTela(): EsqueletoDaTela {
  return useContext(ContextoEsqueletoDaTela);
}
