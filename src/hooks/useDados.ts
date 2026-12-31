import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { segurarEsqueleto } from '@/utils/chegadaAoSistema';
import { useEsqueletoDaTela } from './useEsqueletoDaTela';

interface EstadoDosDados<T> {
  dados: T | null;
  falhou: boolean;
}

export function useDados<T>(buscar: () => Promise<T>, { comEsqueleto = false } = {}) {
  const [estado, setEstado] = useState<EstadoDosDados<T>>({ dados: null, falhou: false });
  const [tentativa, setTentativa] = useState(0);
  const jaMostrou = useRef(false);
  const { registrar, liberar } = useEsqueletoDaTela();

  useLayoutEffect(() => {
    if (comEsqueleto) registrar();
  }, [comEsqueleto, registrar]);

  useEffect(() => {
    let ativo = true;
    const entregar = (novo: EstadoDosDados<T>) => {
      if (!ativo) return;
      jaMostrou.current = true;
      setEstado(novo);
      if (comEsqueleto) liberar();
    };
    const espera = comEsqueleto && !jaMostrou.current ? segurarEsqueleto() : null;
    setEstado({ dados: null, falhou: false });
    buscar().then(
      async (dados) => {
        await espera;
        entregar({ dados, falhou: false });
      },
      async () => {
        await espera;
        entregar({ dados: null, falhou: true });
      },
    );
    return () => {
      ativo = false;
    };
  }, [buscar, tentativa, comEsqueleto, liberar]);

  const tentarDeNovo = useCallback(() => setTentativa((atual) => atual + 1), []);

  const atualizar = useCallback(
    () =>
      buscar().then(
        (dados) => setEstado({ dados, falhou: false }),
        () => undefined,
      ),
    [buscar],
  );

  return { ...estado, tentarDeNovo, atualizar };
}
