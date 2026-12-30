import { useCallback, useEffect, useState } from 'react';
import { transicionarParaOSistema } from '@/components/login/transicaoDoLogin';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';

const DURACAO_DA_ENTRADA_MS = 2200;
const DURACAO_DA_DESPEDIDA_MS = 1280;

type Momento = 'chegando' | 'saindo';

export function useMomentoDoLogin(tela: string) {
  const [telaDeChegada] = useState(tela);
  const [momento, setMomento] = useState<Momento | null>('chegando');
  const [quemEntra, setQuemEntra] = useState<UsuarioResponseDTO | null>(null);

  useEffect(() => {
    const espera = window.setTimeout(
      () => setMomento((atual) => (atual === 'chegando' ? null : atual)),
      DURACAO_DA_ENTRADA_MS,
    );
    return () => window.clearTimeout(espera);
  }, []);

  const despedir = useCallback(async (abrir: () => void, usuario: UsuarioResponseDTO) => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMomento('saindo');
      setQuemEntra(usuario);
      await new Promise((resolver) => window.setTimeout(resolver, DURACAO_DA_DESPEDIDA_MS));
    }
    transicionarParaOSistema(abrir);
  }, []);

  return { momento: momento === 'chegando' && tela !== telaDeChegada ? null : momento, quemEntra, despedir };
}
