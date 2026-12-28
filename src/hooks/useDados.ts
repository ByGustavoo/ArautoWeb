import { useCallback, useEffect, useState } from 'react';

interface EstadoDosDados<T> {
  dados: T | null;
  falhou: boolean;
}

export function useDados<T>(buscar: () => Promise<T>) {
  const [estado, setEstado] = useState<EstadoDosDados<T>>({ dados: null, falhou: false });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    setEstado({ dados: null, falhou: false });
    buscar().then(
      (dados) => ativo && setEstado({ dados, falhou: false }),
      () => ativo && setEstado({ dados: null, falhou: true }),
    );
    return () => {
      ativo = false;
    };
  }, [buscar, tentativa]);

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
