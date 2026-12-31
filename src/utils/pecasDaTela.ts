export const REVELAVEIS = 'li, tbody tr, [role="row"], [data-revela], [data-revela-dentro] > *';
export const FIXOS = '[role="radiogroup"], [role="tablist"], [data-fixo]';

const IGNORADAS = '.visually-hidden, [hidden], style, script, option, input[type="radio"], input[type="checkbox"]';
const CONTROLES = 'form, button, input, select, textarea, [role="radiogroup"], [role="combobox"]';
const QUADROS = 'li, section, article, header, tr';
const OSSO = '[data-osso]';

const MENOR_BLOCO = 22;
const MAIOR_BLOCO = 84;
const MAIOR_LINHA = 64;
const MAIOR_LARGURA_DO_BLOCO = 1000;
const MAIOR_ICONE = 60;
const MENOR_AREA_VISIVEL = 3;
const VAO_NA_MESMA_LINHA = 10;
const ALTURA_DO_TEXTO = 0.78;
const MENOR_TEXTO = 8;
const MAIOR_TEXTO = 28;

export interface Area {
  esquerda: number;
  topo: number;
  direita: number;
  base: number;
}

export interface Peca {
  alvo: HTMLElement | SVGElement;
  tipo: 'texto' | 'bloco' | 'osso';
  areas: Area[];
  raio: string;
}

function medir({ left, top, right, bottom }: DOMRect): Area {
  return { esquerda: left, topo: top, direita: right, base: bottom };
}

function recortar(area: Area, corte: Area): Area {
  return {
    esquerda: Math.max(area.esquerda, corte.esquerda),
    topo: Math.max(area.topo, corte.topo),
    direita: Math.min(area.direita, corte.direita),
    base: Math.min(area.base, corte.base),
  };
}

function aparece({ esquerda, topo, direita, base }: Area): boolean {
  return direita - esquerda >= MENOR_AREA_VISIVEL && base - topo >= MENOR_AREA_VISIVEL;
}

export function juntarNaMesmaLinha(areas: Area[]): Area[] {
  return areas.reduce<Area[]>((linhas, area) => {
    const anterior = linhas.at(-1);
    const continua =
      anterior && area.topo < anterior.base && area.base > anterior.topo && area.esquerda - anterior.direita < VAO_NA_MESMA_LINHA;
    if (!continua) return [...linhas, area];
    return [
      ...linhas.slice(0, -1),
      {
        esquerda: Math.min(anterior.esquerda, area.esquerda),
        topo: Math.min(anterior.topo, area.topo),
        direita: Math.max(anterior.direita, area.direita),
        base: Math.max(anterior.base, area.base),
      },
    ];
  }, []);
}

export function afinarLinha({ esquerda, topo, direita, base }: Area, tamanhoDaFonte: number): Area {
  const altura = Math.min(MAIOR_TEXTO, Math.max(MENOR_TEXTO, tamanhoDaFonte * ALTURA_DO_TEXTO));
  const meio = (topo + base) / 2;
  return { esquerda, direita, topo: meio - altura / 2, base: meio + altura / 2 };
}

function temMoldura({ backgroundColor, borderTopWidth, borderTopLeftRadius }: CSSStyleDeclaration): boolean {
  const pintada = backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(borderTopWidth) > 0;
  return pintada && parseFloat(borderTopLeftRadius) > 0;
}

export function ehQuadro(peca: Element): boolean {
  const unica = peca.childElementCount === 1 ? peca.firstElementChild : null;
  return [peca, unica].some(
    (parte) => parte && parte.getBoundingClientRect().height > MAIOR_LINHA && temMoldura(getComputedStyle(parte)),
  );
}

function ehBloco(peca: HTMLElement, estilo: CSSStyleDeclaration): boolean {
  if (peca.matches('[data-bloco]')) return true;
  const { width, height } = peca.getBoundingClientRect();
  const cabe =
    height >= MENOR_BLOCO && height <= MAIOR_BLOCO && width >= MENOR_BLOCO && width < MAIOR_LARGURA_DO_BLOCO;
  if (!cabe || !temMoldura(estilo)) return false;
  if (peca.matches(CONTROLES)) return true;
  const temConteudo = peca.textContent?.trim() || peca.querySelector('svg, input');
  return Boolean(temConteudo) && !peca.matches(QUADROS) && !peca.querySelector(OSSO);
}

function medirTexto(texto: Text): Area[] {
  const trecho = document.createRange();
  trecho.selectNodeContents(texto);
  return [...trecho.getClientRects()].map(medir);
}

export function listarPecas(raiz: HTMLElement): Peca[] {
  const pecas: Peca[] = [];
  const guardar = (alvo: Peca['alvo'], tipo: Peca['tipo'], areas: Area[], corte: Area, raio = '') => {
    const visiveis = areas.map((area) => recortar(area, corte)).filter(aparece);
    if (visiveis.length > 0) pecas.push({ alvo, tipo, areas: visiveis, raio });
  };

  const visitar = (peca: Element, corte: Area) => {
    if (peca.matches(IGNORADAS)) return;
    const caixa = peca.getBoundingClientRect();
    if (peca instanceof SVGElement) {
      if (caixa.width <= MAIOR_ICONE) guardar(peca, 'bloco', [medir(caixa)], corte);
      return;
    }
    if (!(peca instanceof HTMLElement)) return;

    const estilo = getComputedStyle(peca);
    if (estilo.display === 'none') return;
    const ehOsso = peca.matches(OSSO);
    if (ehOsso || ehBloco(peca, estilo)) {
      guardar(peca, ehOsso ? 'osso' : 'bloco', [medir(caixa)], corte, estilo.borderRadius);
      return;
    }

    const corteDeDentro = estilo.overflowY === 'visible' ? corte : recortar(medir(caixa), corte);
    const linhas: Area[] = [];
    peca.childNodes.forEach((filho) => {
      if (filho instanceof Element) visitar(filho, corteDeDentro);
      else if (filho instanceof Text && filho.data.trim()) linhas.push(...medirTexto(filho));
    });
    const tamanhoDaFonte = parseFloat(estilo.fontSize);
    const textos = juntarNaMesmaLinha(linhas).map((linha) => afinarLinha(linha, tamanhoDaFonte));
    guardar(peca, 'texto', textos, corteDeDentro);
  };

  const semCorte = { esquerda: -Infinity, topo: -Infinity, direita: Infinity, base: Infinity };
  [...raiz.children].filter((filho) => !filho.matches('[data-camada]')).forEach((filho) => visitar(filho, semCorte));
  return pecas;
}
