import { useLayoutEffect, useRef } from 'react';

const DURACAO_DO_DESLIZE_MS = 420;
const DURACAO_DA_CHEGADA_MS = 260;
const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';

function nomeDaPeca(peca: HTMLElement, indice: number): string {
  if (indice === 0) return 'marca';
  return peca.querySelector('input')?.name || peca.tagName;
}

function deslocamentoAtual(peca: HTMLElement): number {
  const { transform } = window.getComputedStyle(peca);
  return transform && transform !== 'none' ? new DOMMatrix(transform).f : 0;
}

export function usePecasQueDeslizam<Elemento extends HTMLElement>(parado: boolean) {
  const area = useRef<Elemento>(null);
  const imovel = useRef(parado);
  imovel.current = parado;

  useLayoutEffect(() => {
    const painel = area.current;
    if (!painel) return;
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let formulario = painel.firstElementChild;
    let topos = new Map<string, number>();

    const listarPecas = () => {
      const pecas = new Map<string, HTMLElement>();
      [...(painel.firstElementChild?.children ?? [])].forEach((peca, indice) => {
        if (!(peca instanceof HTMLElement) || peca.offsetHeight <= 1) return;
        const nome = nomeDaPeca(peca, indice);
        if (!pecas.has(nome)) pecas.set(nome, peca);
      });
      return pecas;
    };

    const guardar = () => {
      topos = new Map([...listarPecas()].map(([nome, peca]) => [nome, peca.offsetTop]));
    };

    const surgir = (elemento: Element, distancia: number, atraso = 0) =>
      elemento.animate([{ opacity: 0, transform: `translateY(${distancia}px)` }, {}], {
        duration: DURACAO_DA_CHEGADA_MS,
        delay: atraso,
        easing: CURVA,
        fill: 'backwards',
      });

    const acompanhar = (mudancas: MutationRecord[]) => {
      const trocouDeTela = painel.firstElementChild !== formulario;
      formulario = painel.firstElementChild;
      if (imovel.current || semMovimento.matches) {
        guardar();
        return;
      }

      let novas = 0;
      listarPecas().forEach((peca, nome) => {
        const anterior = topos.get(nome);
        if (anterior === undefined) {
          surgir(peca, 10, 60 + 40 * novas);
          novas += 1;
          return;
        }
        const distancia = anterior + deslocamentoAtual(peca) - peca.offsetTop;
        const mudaDeTexto = trocouDeTela && nome !== 'marca' && nome !== 'usuario';
        if (Math.abs(distancia) < 1 && !mudaDeTexto) return;
        peca.animate(
          [{ transform: `translateY(${distancia}px)`, ...(mudaDeTexto ? { opacity: 0 } : {}) }, { transform: 'none' }],
          { duration: DURACAO_DO_DESLIZE_MS, easing: CURVA },
        );
      });

      if (!trocouDeTela) {
        mudancas
          .flatMap(({ addedNodes }) => [...addedNodes])
          .filter((no): no is HTMLElement => no instanceof HTMLElement && no.parentElement !== formulario)
          .forEach((no) => surgir(no, -6));
      }
      guardar();
    };

    guardar();
    const mudancas = new MutationObserver(acompanhar);
    const tamanho = new ResizeObserver(guardar);
    mudancas.observe(painel, { childList: true, subtree: true });
    tamanho.observe(painel);
    return () => {
      mudancas.disconnect();
      tamanho.disconnect();
    };
  }, []);

  return area;
}
