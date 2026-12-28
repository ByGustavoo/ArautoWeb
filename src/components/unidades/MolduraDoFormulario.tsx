import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import styles from './Unidades.module.css';

export interface EnvioDoFormulario {
  enviando: boolean;
  falhou: boolean;
}

interface MolduraDoFormularioProps {
  titulo: string;
  salvar: string;
  envio: EnvioDoFormulario;
  aoConfirmar: () => void;
  aoFechar: () => void;
  children: ReactNode;
}

export function MolduraDoFormulario({
  titulo,
  salvar,
  envio: { enviando, falhou },
  aoConfirmar,
  aoFechar,
  children,
}: MolduraDoFormularioProps) {
  const cabecalho = useRef<HTMLHeadingElement>(null);

  useEffect(() => cabecalho.current?.focus({ preventScroll: true }), []);

  return (
    <form
      className={styles.formulario}
      noValidate
      onKeyDown={(evento) => {
        if (evento.key === 'Escape' && !enviando) aoFechar();
      }}
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!enviando) aoConfirmar();
      }}
    >
      <header className={styles.topoDoPainel}>
        <h2 ref={cabecalho} tabIndex={-1}>
          {titulo}
        </h2>
        <button
          type="button"
          className={styles.fechar}
          aria-label="Fechar sem salvar"
          disabled={enviando}
          onClick={aoFechar}
        >
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>
      {children}
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.acoes}>
        <Botao variante="secondary" tamanho="lg" disabled={enviando} onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao type="submit" tamanho="lg" carregando={enviando}>
          {salvar}
        </Botao>
      </div>
    </form>
  );
}
