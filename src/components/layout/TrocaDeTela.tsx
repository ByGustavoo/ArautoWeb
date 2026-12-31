import { Component, createRef } from 'react';
import type { ReactNode } from 'react';
import styles from './TrocaDeTela.module.css';

const DURACAO_DA_SAIDA_MS = 180;
const PASSO_DA_SAIDA_MS = 18;
const DURACAO_DA_ENTRADA_MS = 200;
const BLOCOS_SUFICIENTES = 4;
const NIVEIS_DE_BLOCOS = 3;

interface TrocaDeTelaProps {
  caminho: string;
  className?: string;
  children: ReactNode;
}

interface Retrato {
  copia: HTMLElement;
  rolagem: number;
  rolados: [HTMLElement, number][];
}

function listarBlocos(copia: HTMLElement): Element[] {
  let blocos: Element[] = [...copia.children].filter((bloco) => !bloco.matches('[data-camada]'));
  for (let nivel = 0; nivel < NIVEIS_DE_BLOCOS && blocos.length < BLOCOS_SUFICIENTES; nivel += 1) {
    blocos = blocos.flatMap((bloco) => (bloco.matches('div') && bloco.children.length > 0 ? [...bloco.children] : bloco));
  }
  return blocos;
}

export class TrocaDeTela extends Component<TrocaDeTelaProps> {
  private readonly palco = createRef<HTMLDivElement>();
  private readonly tela = createRef<HTMLDivElement>();
  private saindo: HTMLElement | null = null;

  getSnapshotBeforeUpdate({ caminho }: TrocaDeTelaProps): Retrato | null {
    const tela = this.tela.current;
    if (caminho === this.props.caminho || !tela) return null;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const copia = tela.cloneNode(true) as HTMLElement;
    const copiados = [...copia.querySelectorAll<HTMLElement>('*')];
    const rolados = [...tela.querySelectorAll<HTMLElement>('*')].flatMap((peca, indice): [HTMLElement, number][] => {
      const copiado = copiados[indice];
      return copiado && peca.scrollTop > 0 ? [[copiado, peca.scrollTop]] : [];
    });
    return { copia, rolagem: window.scrollY, rolados };
  }

  componentDidUpdate(_: TrocaDeTelaProps, __: unknown, retrato: Retrato | null) {
    if (retrato) this.despedir(retrato);
  }

  componentWillUnmount() {
    this.saindo?.remove();
  }

  private despedir({ copia, rolagem, rolados }: Retrato) {
    this.saindo?.remove();
    const saida = document.createElement('div');
    saida.className = styles.saida ?? '';
    saida.setAttribute('aria-hidden', 'true');
    saida.setAttribute('inert', '');
    [copia, ...copia.querySelectorAll('[id]:not(svg [id])')].forEach((peca) => peca.removeAttribute('id'));
    copia.style.marginTop = `${-rolagem}px`;
    saida.append(copia);
    this.palco.current?.append(saida);
    this.saindo = saida;
    rolados.forEach(([peca, topo]) => {
      peca.scrollTop = topo;
    });

    const blocos = listarBlocos(copia);
    const total = DURACAO_DA_SAIDA_MS + (blocos.length - 1) * PASSO_DA_SAIDA_MS;
    const despedidas = blocos.map((bloco, ordem) =>
      bloco.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], {
        duration: DURACAO_DA_SAIDA_MS,
        delay: ordem * PASSO_DA_SAIDA_MS,
        easing: 'ease-in',
        fill: 'both',
      }),
    );
    this.tela.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: DURACAO_DA_ENTRADA_MS,
      delay: Math.min(total, DURACAO_DA_SAIDA_MS + BLOCOS_SUFICIENTES * PASSO_DA_SAIDA_MS) * 0.8,
      fill: 'backwards',
    });
    Promise.allSettled(despedidas.map(({ finished }) => finished)).then(() => saida.remove());
  }

  render() {
    return (
      <div ref={this.palco} className={styles.palco}>
        <div ref={this.tela} className={this.props.className}>
          {this.props.children}
        </div>
      </div>
    );
  }
}
