import { useEffect, useLayoutEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Ellipsis } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MenuDeAcoes.module.css';

export interface AcaoDoMenu {
  rotulo: string;
  icone: LucideIcon;
  perigo?: boolean;
  aoEscolher: () => void;
}

interface MenuDeAcoesProps {
  id: string;
  rotulo: string;
  acoes: AcaoDoMenu[];
}

const DISTANCIA_DO_BOTAO = 8;

function limiteDeBaixo(elemento: HTMLElement): number {
  for (let pai = elemento.parentElement; pai; pai = pai.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(pai).overflowY)) {
      return Math.min(pai.getBoundingClientRect().bottom, window.innerHeight);
    }
  }
  return window.innerHeight;
}

export function MenuDeAcoes({ id, rotulo, acoes }: MenuDeAcoesProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const [paraCima, setParaCima] = useState(false);

  useLayoutEffect(() => {
    if (!aberto || !botao.current || !painel.current) return;
    const fim = botao.current.getBoundingClientRect().bottom + painel.current.offsetHeight + DISTANCIA_DO_BOTAO;
    setParaCima(fim > limiteDeBaixo(botao.current));
  }, [aberto, botao, painel]);

  useEffect(() => {
    if (aberto) painel.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [aberto, painel]);

  const aoTeclar = (evento: KeyboardEvent<HTMLDivElement>) => {
    const itens = [...evento.currentTarget.querySelectorAll('button')];
    const atual = itens.findIndex((item) => item === document.activeElement);
    const destinos: Record<string, number> = {
      ArrowDown: (atual + 1) % itens.length,
      ArrowUp: (Math.max(atual, 0) - 1 + itens.length) % itens.length,
      Home: 0,
      End: itens.length - 1,
    };
    const destino = destinos[evento.key];
    if (destino === undefined) return;
    evento.preventDefault();
    itens[destino]?.focus();
  };

  return (
    <div ref={area} className={styles.area} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        id={id}
        type="button"
        className={styles.botao}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={rotulo}
        onClick={alternar}
      >
        <Ellipsis size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      {aberto ? (
        <div
          ref={painel}
          className={juntarClasses(styles.menu, paraCima && styles.paraCima)}
          role="menu"
          aria-label={rotulo}
          tabIndex={-1}
          onKeyDown={aoTeclar}
        >
          {acoes.map(({ rotulo: texto, icone: Icone, perigo, aoEscolher }) => (
            <button
              key={texto}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={juntarClasses(styles.acao, perigo && styles.perigo)}
              onClick={() => {
                fechar();
                aoEscolher();
              }}
            >
              <Icone size={17} strokeWidth={2} aria-hidden="true" />
              {texto}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
