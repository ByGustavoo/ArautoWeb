import { FIXOS, REVELAVEIS, ehQuadro, listarPecas } from './pecasDaTela';
import type { Area, Peca } from './pecasDaTela';

const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)';
const CURVA_DO_SALTO = 'cubic-bezier(0.34, 1.6, 0.5, 1)';
const SUMICO_DO_OSSO_MS = 170;
const FOLGA_DEPOIS_DO_OSSO_MS = 130;
const ESPERA_DA_VIDA_MS = 160;

const RITMO_DO_DIA = { espalhar: 380, duracao: 340 };
const RITMO_DA_CHEGADA = { espalhar: 720, duracao: 460 };

const CHEGADAS: Record<string, { de: string; duracao: number; curva: string }> = {
  lado: { de: '-150px 0', duracao: 820, curva: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  rua: { de: '-300px 0', duracao: 1050, curva: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  baixo: { de: '0 170px', duracao: 760, curva: 'cubic-bezier(0.34, 1.3, 0.5, 1)' },
};

interface OpcoesDaCobertura {
  classeDoOsso: string;
  chegando: boolean;
}

export interface Cobertura {
  revelar: () => Promise<void>;
  desfazer: () => void;
}

function semMovimento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function agruparPecas(raiz: HTMLElement): Element[] {
  const grupos = new Set(
    listarPecas(raiz)
      .filter(({ tipo }) => tipo !== 'osso')
      .map(({ alvo }) => {
        const linha = alvo.closest(REVELAVEIS);
        return linha && raiz.contains(linha) && !linha.matches(FIXOS) && !ehQuadro(linha) ? linha : alvo;
      }),
  );
  return [...grupos].filter((grupo) => {
    for (let acima = grupo.parentElement; acima && acima !== raiz; acima = acima.parentElement) {
      if (grupos.has(acima as HTMLElement)) return false;
    }
    return true;
  });
}

function animarVida(grupo: Element, atraso: number): Animation[] {
  const opcoes = { delay: atraso + ESPERA_DA_VIDA_MS, fill: 'backwards' } as const;
  const chegadas = [...grupo.querySelectorAll<SVGElement>('[data-chega]')].flatMap((personagem) => {
    const chegada = CHEGADAS[personagem.dataset.chega ?? ''];
    if (!chegada) return [];
    const { de, duracao, curva } = chegada;
    const tempo = { ...opcoes, duration: duracao, easing: curva };
    return [
      personagem.animate([{ translate: de }, { translate: '0 0' }], tempo),
      ...[...personagem.querySelectorAll('[data-gira]')].map((roda) =>
        roda.animate([{ rotate: '-780deg' }, { rotate: '0deg' }], tempo),
      ),
    ];
  });
  const saltos = [...grupo.querySelectorAll('[data-salta]')].map((icone) =>
    icone.animate([{ scale: 0.3, rotate: '-12deg' }, { scale: 1, rotate: '0deg' }], {
      ...opcoes,
      duration: 620,
      easing: CURVA_DO_SALTO,
    }),
  );
  return [...chegadas, ...saltos];
}

export function cobrirTela(raiz: HTMLElement, camada: HTMLElement, opcoes: OpcoesDaCobertura): Cobertura {
  const { espalhar, duracao } = opcoes.chegando ? RITMO_DA_CHEGADA : RITMO_DO_DIA;
  const topoDaTela = raiz.getBoundingClientRect().top;
  const animacoes: Animation[] = [];
  const esperas: number[] = [];
  let cobertas: Peca['alvo'][] = [];

  const calcularAtraso = (topo: number) => (Math.max(0, topo - topoDaTela) / window.innerHeight) * espalhar;
  const descobrir = (peca: Element) => peca.removeAttribute('data-coberto');

  const desenharOsso = ({ esquerda, topo, direita, base }: Area, raio: string) => {
    const origem = camada.getBoundingClientRect();
    const osso = document.createElement('span');
    osso.className = opcoes.classeDoOsso;
    Object.assign(osso.style, {
      left: `${esquerda - origem.left}px`,
      top: `${topo - origem.top}px`,
      width: `${direita - esquerda}px`,
      height: `${base - topo}px`,
      borderRadius: raio,
    });
    camada.append(osso);
  };

  const limpar = () => {
    cobertas.forEach(descobrir);
    cobertas = [];
    camada.replaceChildren();
  };

  const cobrir = () => {
    limpar();
    listarPecas(raiz).forEach(({ alvo, tipo, areas, raio }) => {
      areas.forEach((area) => desenharOsso(area, raio));
      if (tipo === 'osso') return;
      alvo.dataset.coberto = tipo;
      cobertas.push(alvo);
    });
  };

  const revelar = async () => {
    window.removeEventListener('resize', cobrir);
    if (semMovimento()) {
      limpar();
      return;
    }

    const ossos = [...camada.children];
    const emAndamento = new Set<Element>();
    agruparPecas(raiz).forEach((grupo) => {
      const { top, bottom } = grupo.getBoundingClientRect();
      if (top > window.innerHeight || bottom < 0) return;
      const atraso = calcularAtraso(top);
      const escondidas = [grupo, ...grupo.querySelectorAll('[data-coberto]')];
      escondidas.forEach((peca) => emAndamento.add(peca));
      esperas.push(window.setTimeout(() => escondidas.forEach(descobrir), atraso));
      animacoes.push(
        grupo.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], {
          duration: duracao,
          delay: atraso + FOLGA_DEPOIS_DO_OSSO_MS,
          easing: CURVA,
          fill: 'backwards',
        }),
        ...(opcoes.chegando ? animarVida(grupo, atraso) : []),
      );
    });
    cobertas.filter((peca) => !emAndamento.has(peca)).forEach(descobrir);

    const sumicos = ossos.map((osso) =>
      osso.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: SUMICO_DO_OSSO_MS,
        delay: calcularAtraso(osso.getBoundingClientRect().top),
        easing: 'ease-out',
        fill: 'forwards',
      }),
    );
    animacoes.push(...sumicos);
    await Promise.allSettled(animacoes.map(({ finished }) => finished));
    ossos.forEach((osso) => osso.remove());
  };

  const desfazer = () => {
    window.removeEventListener('resize', cobrir);
    esperas.forEach((espera) => window.clearTimeout(espera));
    animacoes.forEach((animacao) => animacao.cancel());
    limpar();
  };

  cobrir();
  window.addEventListener('resize', cobrir);
  return { revelar, desfazer };
}
