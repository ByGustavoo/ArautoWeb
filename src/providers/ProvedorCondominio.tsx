import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useDados } from '@/hooks/useDados';
import { buscarCondominio } from '@/services/condominioService';
import type { CondominioResponseDTO } from '@/types/dto/condominio';

interface EstadoDoCondominio {
  dados: CondominioResponseDTO | null;
  falhou: boolean;
  tentarDeNovo: () => void;
  atualizar: () => Promise<void>;
}

const ContextoCondominio = createContext<EstadoDoCondominio | null>(null);

export function ProvedorCondominio({ children }: { children: ReactNode }) {
  return <ContextoCondominio.Provider value={useDados(buscarCondominio)}>{children}</ContextoCondominio.Provider>;
}

export function useEstadoDoCondominio(): EstadoDoCondominio {
  const estado = useContext(ContextoCondominio);
  if (!estado) throw new Error('useEstadoDoCondominio precisa do ProvedorCondominio');
  return estado;
}

export function useNomeDoCondominio(): string {
  return useEstadoDoCondominio().dados?.nome ?? '';
}
