import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { passarTurno } from '@/services/passagemDeTurnoService';
import { abrirSessao, encerrarSessao, prepararSistema, retomarSessao } from '@/services/sessaoService';
import type { PrepararSistemaRequestDTO } from '@/types/dto/sessao';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { useEstadoDoCondominio } from './ProvedorCondominio';

export type AoAbrir = (abrir: () => void, usuario: UsuarioResponseDTO) => Promise<void> | void;

interface ValorContextoSessao {
  preparado: boolean;
  usuario: UsuarioResponseDTO | null;
  preparar: (dados: PrepararSistemaRequestDTO) => Promise<void>;
  entrar: (idUsuario: string, aoAbrir: AoAbrir) => Promise<void>;
  trocarUsuario: (usuario: UsuarioResponseDTO) => void;
  passarTurnoPara: (idUsuario: string) => Promise<void>;
  sair: () => void;
}

const ContextoSessao = createContext<ValorContextoSessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const { atualizar: atualizarCondominio } = useEstadoDoCondominio();
  const [conferindo, setConferindo] = useState(true);
  const [preparado, setPreparado] = useState(false);
  const [usuario, setUsuario] = useState<UsuarioResponseDTO | null>(null);

  useEffect(() => {
    void retomarSessao().then((sessao) => {
      setPreparado(sessao.preparado);
      setUsuario(sessao.usuario);
      setConferindo(false);
    });
  }, []);

  const preparar = useCallback(
    async (dados: PrepararSistemaRequestDTO) => {
      await prepararSistema(dados);
      await atualizarCondominio();
      setPreparado(true);
    },
    [atualizarCondominio],
  );

  const entrar = useCallback(async (idUsuario: string, aoAbrir: AoAbrir) => {
    const quemEntrou = await abrirSessao(idUsuario);
    await aoAbrir(() => setUsuario(quemEntrou), quemEntrou);
  }, []);

  const passarTurnoPara = useCallback(
    async (idUsuario: string) => {
      if (!usuario) return;
      await passarTurno(usuario, idUsuario);
      setUsuario(await abrirSessao(idUsuario));
    },
    [usuario],
  );

  const sair = useCallback(() => {
    encerrarSessao();
    setUsuario(null);
  }, []);

  const valor = useMemo<ValorContextoSessao>(
    () => ({ preparado, usuario, preparar, entrar, trocarUsuario: setUsuario, passarTurnoPara, sair }),
    [preparado, usuario, preparar, entrar, passarTurnoPara, sair],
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
