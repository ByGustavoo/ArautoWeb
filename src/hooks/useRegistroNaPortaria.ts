import { useState } from 'react';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { useSessao } from '@/providers/ProvedorSessao';
import { ErroBloqueio, registrarEntrada, registrarEntradaNegada } from '@/services/consultaService';
import type {
  BloqueioResponseDTO,
  RegistrarEntradaNegadaRequestDTO,
  RegistrarEntradaRequestDTO,
  VisitaResponseDTO,
} from '@/types/dto/consulta';

export type FalhaNoRegistro = { tipo: 'BLOQUEIO'; bloqueio: BloqueioResponseDTO } | { tipo: 'CONEXAO' };

export function useRegistroNaPortaria(aoRegistrar: (visita: VisitaResponseDTO) => void) {
  const { usuario } = useSessao();
  const { atualizar: atualizarResumo } = useEstadoDoResumo();
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<FalhaNoRegistro | null>(null);
  const autor = usuario?.nome ?? '';

  const enviar = async (registrar: () => Promise<VisitaResponseDTO>) => {
    if (enviando) return;
    setEnviando(true);
    setFalha(null);
    try {
      aoRegistrar(await registrar());
    } catch (erro) {
      setFalha(erro instanceof ErroBloqueio ? { tipo: 'BLOQUEIO', bloqueio: erro.bloqueio } : { tipo: 'CONEXAO' });
      setEnviando(false);
    }
  };

  return {
    enviando,
    falha,
    registrar: (dados: RegistrarEntradaRequestDTO) => enviar(() => registrarEntrada(dados, autor)),
    negar: (dados: RegistrarEntradaNegadaRequestDTO) => enviar(async () => {
        const visita = await registrarEntradaNegada(dados, autor);
        void atualizarResumo();
        return visita;
      }),
  };
}
