import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { autenticar } from '@/services/autenticacaoService';
import type { LoginRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

interface ValorContextoSessao {
  usuario: UsuarioResponseDTO | null;
  entrar: (dados: LoginRequestDTO) => Promise<void>;
  sair: () => void;
}

const ContextoSessao = createContext<ValorContextoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(null);

  const entrar = useCallback(async (dados: LoginRequestDTO) => {
    setUsuario(await autenticar(dados));
  }, []);

  const sair = useCallback(() => setUsuario(null), []);

  const valor = useMemo<ValorContextoSessao>(() => ({ usuario, entrar, sair }), [usuario, entrar, sair]);

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>;
}

export function useSessao(): ValorContextoSessao {
  const contexto = useContext(ContextoSessao);
  if (!contexto) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>.');
  return contexto;
}
