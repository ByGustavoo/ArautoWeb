import { flushSync } from 'react-dom';

const CLASSE = 'trocando-tema';

interface TransicaoDeVisao {
  finished: Promise<void>;
}

interface DocumentoComTransicao {
  startViewTransition?: (atualizar: () => void) => TransicaoDeVisao;
}

let emAndamento: TransicaoDeVisao | null = null;

export function espalharTema(botao: HTMLElement, trocar: () => void): void {
  const documento = document as unknown as DocumentoComTransicao;
  if (!documento.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    trocar();
    return;
  }

  const { left, top, width, height } = botao.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const raio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const raiz = document.documentElement;
  raiz.style.setProperty('--tema-x', `${x}px`);
  raiz.style.setProperty('--tema-y', `${y}px`);
  raiz.style.setProperty('--tema-raio', `${raio}px`);

  const transicao = documento.startViewTransition(() => {
    raiz.classList.add(CLASSE);
    flushSync(trocar);
  });
  emAndamento = transicao;
  const encerrar = () => {
    if (emAndamento !== transicao) return;
    emAndamento = null;
    raiz.classList.remove(CLASSE);
  };
  transicao.finished.then(encerrar, encerrar);
}
