import { flushSync } from 'react-dom';

const CLASSE = 'trocando-tema';

interface DocumentoComTransicao {
  startViewTransition?: (atualizar: () => void) => { finished: Promise<void> };
}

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
  raiz.classList.add(CLASSE);
  const encerrar = () => raiz.classList.remove(CLASSE);
  documento.startViewTransition(() => flushSync(trocar)).finished.then(encerrar, encerrar);
}
