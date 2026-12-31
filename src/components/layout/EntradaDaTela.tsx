import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CLASSE_DO_OSSO } from '@/components/ui/Esqueleto';
import { ContextoEsqueletoDaTela } from '@/hooks/useEsqueletoDaTela';
import { esperarChegada, estaChegando } from '@/utils/chegadaAoSistema';
import { cobrirTela } from '@/utils/cobrirTela';
import type { Cobertura } from '@/utils/cobrirTela';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './EntradaDaTela.module.css';

const ESPERA_MAXIMA_COBERTA_MS = 1200;

interface EntradaDaTelaProps {
  caminho: string;
  children: ReactNode;
}

export function EntradaDaTela({ caminho, children }: EntradaDaTelaProps) {
  const camada = useRef<HTMLDivElement>(null);
  const temEsqueleto = useRef(false);
  const cobertura = useRef<Cobertura | null>(null);
  const revelada = useRef<Cobertura | null>(null);
  const [liberacoes, setLiberacoes] = useState(0);

  const esqueleto = useMemo(
    () => ({
      registrar: () => {
        temEsqueleto.current = true;
      },
      liberar: () => setLiberacoes((atual) => atual + 1),
      estaCoberta: () => cobertura.current !== null,
    }),
    [],
  );

  const revelar = () => {
    const atual = cobertura.current;
    if (!atual || revelada.current === atual) return;
    revelada.current = atual;
    atual.revelar().then(() => {
      if (cobertura.current === atual) cobertura.current = null;
    });
  };

  useLayoutEffect(() => {
    const raiz = camada.current?.parentElement;
    if (!temEsqueleto.current || !camada.current || !raiz) return;
    temEsqueleto.current = false;

    const nova = cobrirTela(raiz, camada.current, {
      classeDoOsso: juntarClasses(CLASSE_DO_OSSO, styles.osso),
      chegando: estaChegando(),
    });
    cobertura.current = nova;
    let limite = 0;
    let ativa = true;
    esperarChegada().then(() => {
      if (ativa) limite = window.setTimeout(revelar, ESPERA_MAXIMA_COBERTA_MS);
    });
    return () => {
      ativa = false;
      window.clearTimeout(limite);
      nova.desfazer();
      cobertura.current = null;
    };
  }, [caminho]);

  useLayoutEffect(() => {
    if (liberacoes > 0) revelar();
  }, [liberacoes]);

  return (
    <ContextoEsqueletoDaTela.Provider value={esqueleto}>
      {children}
      <div ref={camada} className={styles.camada} data-camada aria-hidden="true" />
    </ContextoEsqueletoDaTela.Provider>
  );
}
