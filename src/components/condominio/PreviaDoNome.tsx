import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, Building2, DoorOpen, LayoutDashboard } from 'lucide-react';
import { MarcaDoMenu } from '@/components/layout/MarcaDoMenu';
import styles from './PreviaDoNome.module.css';

const ITENS = [
  { icone: DoorOpen, largura: 70 },
  { icone: LayoutDashboard, largura: 96 },
  { icone: Building2, largura: 84 },
];

interface PreviaDoNomeProps {
  nome: ReactNode;
  aoMedir: (cabeNoMenu: boolean) => void;
}

export function PreviaDoNome({ nome, aoMedir }: PreviaDoNomeProps) {
  const nomeNoMenu = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const elemento = nomeNoMenu.current;
    if (!elemento) return;
    const medir = () => aoMedir(elemento.scrollWidth <= elemento.clientWidth);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [nome, aoMedir]);

  return (
    <>
      <figure className={styles.previa}>
        <figcaption>No menu</figcaption>
        <div className={styles.quadro} aria-hidden="true">
          <div className={styles.menu}>
            <div className={styles.marca}>
              <MarcaDoMenu ref={nomeNoMenu} condominio={nome} />
            </div>
            {ITENS.map(({ icone: Icone, largura }, indice) => (
              <span key={largura} className={styles.item} data-ativo={indice === 0 || undefined}>
                <Icone size={17} strokeWidth={2} />
                <span style={{ width: largura }} />
              </span>
            ))}
          </div>
          <div className={styles.conteudo}>
            <span />
            <span />
          </div>
        </div>
      </figure>
      <figure className={styles.previa}>
        <figcaption>Na tela de entrada</figcaption>
        <div className={styles.quadro} aria-hidden="true">
          <div className={styles.entrada}>
            <strong>Entrar na portaria</strong>
            <span className={styles.nome}>{nome}</span>
            <span className={styles.campo} />
            <span className={styles.campo} />
            <span className={styles.botao}>
              Entrar <ArrowRight size={15} strokeWidth={2} />
            </span>
          </div>
        </div>
      </figure>
    </>
  );
}
