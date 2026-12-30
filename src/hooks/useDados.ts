import { useCallback, useEffect, useRef, useState } from 'react';
import { esperarChegada } from '@/utils/chegadaAoSistema';

const MINIMO_DO_ESQUELETO_MS = 400;

interface EstadoDosDados<T> {
  dados: T | null;
  falhou: boolean;
}

function segurarEsqueleto(): Promise<unknown> {
  return Promise.all([esperarChegada(), new Promise((concluir) => setTimeout(concluir, MINIMO_DO_ESQUELETO_MS))]);
}

export function useDados<T>(buscar: () => Promise<T>, { comEsqueleto = false } = {}) {
  const [estado, setEstado] = useState<EstadoDosDados<T>>({ dados: null, falhou: false });
  const [tentativa, setTentativa] = useState(0);
  const jaMostrou = useRef(false);

  useEffect(() => {
    let ativo = true;
    const entregar = (novo: EstadoDosDados<T>) => {
      if (!ativo) return;
      jaMostrou.current = true;
      setEstado(novo);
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
  }, [buscar, tentativa, comEsqueleto]);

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
