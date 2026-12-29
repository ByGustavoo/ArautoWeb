import { useEffect } from 'react';
import type { UsoDaSessao } from '@/regras/fimDaSessao';
import { buscarSessao } from '@/services/autenticacaoService';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';

const INTERVALO_MS = 60_000;
const SINAIS_DE_USO = ['pointerdown', 'keydown', 'wheel'] as const;

export function useSessaoViva(
  idUsuario: string | null,
  aoMudar: (usuario: UsuarioResponseDTO | null, uso: UsoDaSessao) => void,
) {
  useEffect(() => {
    if (!idUsuario) return;
    let ativo = true;
    let usou = false;
    const uso: UsoDaSessao = { abertaEm: Date.now(), ultimoUsoEm: Date.now() };
    const marcarUso = () => {
      usou = true;
    };
    const conferir = () => {
      const automatica = !usou;
      if (usou) uso.ultimoUsoEm = Date.now();
      usou = false;
      buscarSessao(automatica).then(
        (usuario) => ativo && usuario?.id !== idUsuario && aoMudar(usuario, uso),
        () => undefined,
      );
    };

    const relogio = setInterval(conferir, INTERVALO_MS);
    for (const sinal of SINAIS_DE_USO) window.addEventListener(sinal, marcarUso, { passive: true });
    return () => {
      ativo = false;
      clearInterval(relogio);
      for (const sinal of SINAIS_DE_USO) window.removeEventListener(sinal, marcarUso);
    };
  }, [idUsuario, aoMudar]);
}
