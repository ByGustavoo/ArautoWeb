import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { autenticar, criarSenha as trocarSenhaProvisoria } from '@/services/autenticacaoService';
import type { TurnoPassadoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { CriarSenhaRequestDTO, LoginRequestDTO, LoginResponseDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

interface ValorContextoSessao {
  usuario: UsuarioResponseDTO | null;
  turnoPassado: TurnoPassadoResponseDTO | null;
  entrar: (dados: LoginRequestDTO) => Promise<LoginResponseDTO>;
  criarSenha: (dados: CriarSenhaRequestDTO) => Promise<void>;
  trocarUsuario: (usuario: UsuarioResponseDTO) => void;
  sair: () => void;
  sairPassandoOTurno: (turnoPassado: TurnoPassadoResponseDTO) => void;
}

const ContextoSessao = createContext<ValorContextoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(null);
  const [turnoPassado, setTurnoPassado] = useState<TurnoPassadoResponseDTO | null>(null);

  const entrar = useCallback(async (dados: LoginRequestDTO) => {
    const resposta = await autenticar(dados);
    if (!resposta.senhaProvisoria) {
      setUsuario(resposta.usuario);
      setTurnoPassado(null);
    }
    return resposta;
  }, []);

  const criarSenha = useCallback(async (dados: CriarSenhaRequestDTO) => {
    setUsuario(await trocarSenhaProvisoria(dados));
    setTurnoPassado(null);
  }, []);

  const sair = useCallback(() => setUsuario(null), []);

  const sairPassandoOTurno = useCallback((passado: TurnoPassadoResponseDTO) => {
    setTurnoPassado(passado);
    setUsuario(null);
  }, []);

  const valor = useMemo<ValorContextoSessao>(
    () => ({ usuario, turnoPassado, entrar, criarSenha, trocarUsuario: setUsuario, sair, sairPassandoOTurno }),
    [usuario, turnoPassado, entrar, criarSenha, sair, sairPassandoOTurno],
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
