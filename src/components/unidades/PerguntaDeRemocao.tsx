import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import styles from './PaginaDaUnidade.module.css';

interface PerguntaDeRemocaoProps {
  pergunta: string;
  manter: string;
  confirmar: string;
  aoManter: () => void;
  aoConfirmar: () => Promise<void>;
  podeConfirmar?: () => boolean;
  children: ReactNode;
}

export function PerguntaDeRemocao({
  pergunta,
  manter,
  confirmar,
  aoManter,
  aoConfirmar,
  podeConfirmar = () => true,
  children,
}: PerguntaDeRemocaoProps) {
  const idPergunta = useId();
  const area = useRef<HTMLDivElement>(null);
  const { enviando, falhou, enviar } = useEnvio();

  useEffect(() => {
    area.current?.focus({ preventScroll: true });
    area.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <div
      ref={area}
      className={styles.pergunta}
      role="group"
      aria-labelledby={idPergunta}
      tabIndex={-1}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape' && !enviando) aoManter();
      }}
    >
      <strong id={idPergunta}>{pergunta}</strong>
      {children}
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.respostas}>
        <Botao variante="secondary" disabled={enviando} onClick={aoManter}>
          {manter}
        </Botao>
        <Botao
          variante="danger"
          carregando={enviando}
          onClick={() => {
            if (podeConfirmar()) enviar(aoConfirmar);
            else area.current?.querySelector('input')?.focus();
          }}
        >
          {confirmar}
        </Botao>
      </div>
    </div>
  );
}
