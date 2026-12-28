import { createContext, useCallback, useContext } from 'react';
import type { ReactNode } from 'react';
import { useDados } from '@/hooks/useDados';
import { buscarResumoDaPortaria } from '@/services/portariaService';
import type { ResumoPortariaResponseDTO } from '@/types/dto/portaria';

interface EstadoDoResumo {
  dados: ResumoPortariaResponseDTO | null;
  falhou: boolean;
  tentarDeNovo: () => void;
  atualizar: () => Promise<void>;
}

const ContextoResumo = createContext<EstadoDoResumo | null>(null);

export function ProvedorResumo({ idUsuario, children }: { idUsuario: number; children: ReactNode }) {
  const buscar = useCallback(() => buscarResumoDaPortaria(idUsuario), [idUsuario]);
  return <ContextoResumo.Provider value={useDados(buscar)}>{children}</ContextoResumo.Provider>;
}

export function useEstadoDoResumo(): EstadoDoResumo {
  const estado = useContext(ContextoResumo);
  if (!estado) throw new Error('useEstadoDoResumo precisa do ProvedorResumo');
  return estado;
}

export function useResumo(): ResumoPortariaResponseDTO | null {
  return useEstadoDoResumo().dados;
}
