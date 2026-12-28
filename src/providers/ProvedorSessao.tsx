import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { autenticar } from '@/services/autenticacaoService';
import type { TurnoPassadoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { LoginRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

interface ValorContextoSessao {
  usuario: UsuarioResponseDTO | null;
  turnoPassado: TurnoPassadoResponseDTO | null;
  entrar: (dados: LoginRequestDTO) => Promise<void>;
  sair: () => void;
  sairPassandoOTurno: (turnoPassado: TurnoPassadoResponseDTO) => void;
}

const ContextoSessao = createContext<ValorContextoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(null);
  const [turnoPassado, setTurnoPassado] = useState<TurnoPassadoResponseDTO | null>(null);

  const entrar = useCallback(async (dados: LoginRequestDTO) => {
    setUsuario(await autenticar(dados));
    setTurnoPassado(null);
  }, []);

  const sair = useCallback(() => setUsuario(null), []);

  const sairPassandoOTurno = useCallback((passado: TurnoPassadoResponseDTO) => {
    setTurnoPassado(passado);
    setUsuario(null);
  }, []);

  const valor = useMemo<ValorContextoSessao>(
    () => ({ usuario, turnoPassado, entrar, sair, sairPassandoOTurno }),
    [usuario, turnoPassado, entrar, sair, sairPassandoOTurno],
  );

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>;
}

export function useSessao(): ValorContextoSessao {
  const contexto = useContext(ContextoSessao);
  if (!contexto) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>.');
  return contexto;
}

export function useUsuario(): UsuarioResponseDTO {
  const { usuario } = useSessao();
  if (!usuario) throw new Error('useUsuario precisa de alguém com a sessão aberta.');
  return usuario;
}
