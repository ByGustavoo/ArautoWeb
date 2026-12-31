import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Undo2 } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import type { SituacaoDaAnulacao } from '@/regras/entradas';
import styles from './DetalheDaEntrada.module.css';

interface AnularEntradaProps {
  situacao: SituacaoDaAnulacao;
  aoPerguntar: () => void;
  aoAnular: () => Promise<void>;
}

export function AnularEntrada({ situacao, aoPerguntar, aoAnular }: AnularEntradaProps) {
  const [perguntando, setPerguntando] = useState(false);
  const { enviando, falhou, enviar } = useEnvio();
  const pergunta = useRef<HTMLDivElement>(null);
  const botaoDeAnular = useRef<HTMLButtonElement>(null);

  const perguntar = () => {
    setPerguntando(true);
    aoPerguntar();
    requestAnimationFrame(() => {
      pergunta.current?.focus({ preventScroll: true });
      pergunta.current?.parentElement?.scrollIntoView({ block: 'nearest' });
    });
  };
  const voltar = () => {
    if (enviando) return;
    setPerguntando(false);
    requestAnimationFrame(() => botaoDeAnular.current?.focus());
  };
  const aoTeclar = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape') voltar();
  };

  if (!perguntando) {
    return (
      <div className={styles.rodape}>
        <Aviso tom="neutro" icone={Undo2} titulo={situacao.explicacao} />
        {situacao.pode ? (
          <Botao ref={botaoDeAnular} variante="secondary" tamanho="lg" larguraTotal icone={Undo2} onClick={perguntar}>
            Anular esta entrada
          </Botao>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.confirmacao} onKeyDown={aoTeclar}>
      <Aviso ref={pergunta} tom="negativo" compacto icone={Undo2} titulo="Anular esta entrada?" role="alert">
        Ela continua na lista, riscada, e deixa de contar nos totais do dia. Não dá para desfazer.
      </Aviso>
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.escolhas}>
        <Botao variante="secondary" tamanho="lg" onClick={voltar}>
          Voltar
        </Botao>
        <Botao variante="danger" tamanho="lg" icone={Undo2} carregando={enviando} onClick={() => enviar(aoAnular)}>
          Sim, anular
        </Botao>
      </div>
    </div>
  );
}
