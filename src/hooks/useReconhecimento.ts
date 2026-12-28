import { useEffect, useRef } from 'react';
import { reconhecerPessoa } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import { capitalizarNome } from '@/utils/capitalizarNome';

const PAUSA_NA_DIGITACAO_MS = 250;

export function useReconhecimento(nome: string, aoReconhecer: (pessoa: PessoaConsultadaResponseDTO | null) => void) {
  const avisar = useRef(aoReconhecer);
  avisar.current = aoReconhecer;
  const procurado = capitalizarNome(nome);

  useEffect(() => {
    let ativo = true;
    const espera = setTimeout(() => {
      const busca = procurado ? reconhecerPessoa(procurado) : Promise.resolve(null);
      busca.then(
        (pessoa) => ativo && avisar.current(pessoa),
        () => ativo && avisar.current(null),
      );
    }, PAUSA_NA_DIGITACAO_MS);
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [procurado]);
}
