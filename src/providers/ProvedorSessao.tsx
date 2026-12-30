import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useSessaoViva } from '@/hooks/useSessaoViva';
import { motivoDoFimDaSessao } from '@/regras/fimDaSessao';
import type { UsoDaSessao } from '@/regras/fimDaSessao';
import {
  autenticar,
  criarSenha as trocarSenhaProvisoria,
  encerrarSessao,
  retomarSessao,
} from '@/services/autenticacaoService';
import type { TurnoPassadoResponseDTO } from '@/types/dto/passagemDeTurno';
import type { LoginRequestDTO, LoginResponseDTO, NovaSenhaRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

interface SessaoExpirada {
  usuario: UsuarioResponseDTO;
  caminho: string;
  motivo: string | null;
}

export type AoAbrir = (abrir: () => void, usuario: UsuarioResponseDTO) => Promise<void> | void;

interface ValorContextoSessao {
  usuario: UsuarioResponseDTO | null;
  sessaoExpirada: SessaoExpirada | null;
  turnoPassado: TurnoPassadoResponseDTO | null;
  entrar: (dados: LoginRequestDTO, aoAbrir: AoAbrir) => Promise<LoginResponseDTO>;
  criarSenha: (dados: NovaSenhaRequestDTO, aoAbrir: AoAbrir) => Promise<void>;
  trocarUsuario: (usuario: UsuarioResponseDTO) => void;
  sair: () => Promise<void>;
  sairPassandoOTurno: (turnoPassado: TurnoPassadoResponseDTO) => Promise<void>;
}

const ContextoSessao = createContext<ValorContextoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [conferindo, setConferindo] = useState(true);
  const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(null);
  const [sessaoExpirada, setSessaoExpirada] = useState<SessaoExpirada | null>(null);
  const [turnoPassado, setTurnoPassado] = useState<TurnoPassadoResponseDTO | null>(null);

  useEffect(() => {
    retomarSessao()
      .then(setUsuario, () => undefined)
      .finally(() => setConferindo(false));
  }, []);

  const mudarSessao = useCallback(
    (atual: UsuarioResponseDTO | null, uso: UsoDaSessao) => {
      if (usuario && !atual) {
        const { pathname, search } = window.location;
        const motivo = motivoDoFimDaSessao(usuario.perfil, uso, Date.now());
        setSessaoExpirada({ usuario, caminho: `${pathname}${search}`, motivo });
      }
      setUsuario(atual);
    },
    [usuario],
  );

  useSessaoViva(usuario?.id ?? null, mudarSessao);

  const abrirSistema = useCallback((atual: UsuarioResponseDTO) => {
    setUsuario(atual);
    setTurnoPassado(null);
  }, []);

  const entrar = useCallback(
    async (dados: LoginRequestDTO, aoAbrir: AoAbrir) => {
      const resposta = await autenticar(dados);
      if (!resposta.senhaProvisoria) await aoAbrir(() => abrirSistema(resposta.usuario), resposta.usuario);
      return resposta;
    },
    [abrirSistema],
  );

  const criarSenha = useCallback(
    async (dados: NovaSenhaRequestDTO, aoAbrir: AoAbrir) => {
      const atual = await trocarSenhaProvisoria(dados);
      await aoAbrir(() => abrirSistema(atual), atual);
    },
    [abrirSistema],
  );

  const sair = useCallback(async () => {
    await encerrarSessao().catch(() => undefined);
    setSessaoExpirada(null);
    setUsuario(null);
  }, []);

  const sairPassandoOTurno = useCallback(
    async (passado: TurnoPassadoResponseDTO) => {
      await encerrarSessao().catch(() => undefined);
      setSessaoExpirada(null);
      setTurnoPassado(passado);
      setUsuario(null);
    },
    [],
  );

  const valor = useMemo<ValorContextoSessao>(
    () => ({
      usuario,
      sessaoExpirada,
      turnoPassado,
      entrar,
      criarSenha,
      trocarUsuario: setUsuario,
      sair,
      sairPassandoOTurno,
    }),
    [usuario, sessaoExpirada, turnoPassado, entrar, criarSenha, sair, sairPassandoOTurno],
  );

  if (conferindo) return null;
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
