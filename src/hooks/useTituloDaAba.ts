import { useEffect } from 'react';
import { NOME_APLICACAO } from '@/constants/aplicacao';

export function useTituloDaAba(titulo: string): void {
  useEffect(() => {
    document.title = `${titulo} | ${NOME_APLICACAO}`;
  }, [titulo]);
}
