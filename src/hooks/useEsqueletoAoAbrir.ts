import { useEffect, useLayoutEffect } from 'react';
import { segurarEsqueleto } from '@/utils/chegadaAoSistema';
import { useEsqueletoDaTela } from './useEsqueletoDaTela';

export function useEsqueletoAoAbrir() {
  const { registrar, liberar } = useEsqueletoDaTela();

  useLayoutEffect(registrar, [registrar]);

  useEffect(() => {
    let ativo = true;
    segurarEsqueleto().then(() => {
      if (ativo) liberar();
    });
    return () => {
      ativo = false;
    };
  }, [liberar]);
}
