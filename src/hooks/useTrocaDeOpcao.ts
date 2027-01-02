import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { CURVA_COM_SALTO, CURVA_DE_SAIDA, semMovimento } from '@/utils/movimento';

const DESVIO_DA_LISTA_PX = 32;
const MAXIMO_EM_ORDEM = 12;

const estaNaTela = (peca: Element) => peca.getBoundingClientRect().top < window.innerHeight;

function animarLista(raiz: HTMLElement, sentido: number): Animation[] {
  const lista = raiz.querySelector('[data-lista]');
  if (!lista) return [];
  lista.scrollTop = 0;
  const linhas = lista.querySelectorAll('li, [data-revela]');
  return [...(linhas.length > 0 ? linhas : lista.children)].filter(estaNaTela).map((peca, ordem) =>
    peca.animate(
      [
        { opacity: 0, transform: `translateX(${sentido * DESVIO_DA_LISTA_PX}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, delay: Math.min(ordem, MAXIMO_EM_ORDEM) * 18, easing: CURVA_DE_SAIDA, fill: 'backwards' },
    ),
  );
}

function lerCorDaFaixa(raiz: HTMLElement | null): string {
  const faixa = raiz?.querySelector('[data-faixa]');
  return faixa ? getComputedStyle(faixa).getPropertyValue('--tom-do-cracha').trim() : '';
}

function animarDetalhe(raiz: HTMLElement, corAnterior: string): Animation[] {
  const detalhe = raiz.querySelector('[data-revela-dentro]');
  if (!detalhe) return [];
  const faixa = detalhe.querySelector('[data-faixa]');
  const retrato = detalhe.querySelector('[data-retrato]');
  const pecas = [...detalhe.querySelectorAll(':scope > header > *, :scope > :not(header)')].filter(
    (peca) => peca !== faixa && peca !== retrato && estaNaTela(peca),
  );
  const subir = (peca: Element, delay: number) =>
    peca.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
      duration: 300,
      delay,
      easing: CURVA_DE_SAIDA,
      fill: 'backwards',
    });

  return [
    ...(faixa && corAnterior
      ? [faixa.animate([{ backgroundColor: corAnterior }, {}], { duration: 300, easing: CURVA_DE_SAIDA })]
      : []),
    ...[...(faixa?.children ?? [])].map((texto) => subir(texto, 0)),
    ...(retrato
      ? [retrato.animate([{ transform: 'scale(0.82)' }, { transform: 'none' }], { duration: 360, easing: CURVA_COM_SALTO })]
      : []),
    ...pecas.map((peca, ordem) => subir(peca, 40 + ordem * 28)),
  ];
}

export function useTrocaDeOpcao(area: RefObject<HTMLElement>, posicao: number, comDetalhe = true) {
  const posicaoAnterior = useRef(posicao);
  const cores = useRef({ anterior: '', atual: '' });

  useLayoutEffect(() => {
    cores.current = { anterior: cores.current.atual, atual: lerCorDaFaixa(area.current) };
  });

  useLayoutEffect(() => {
    const sentido = Math.sign(posicao - posicaoAnterior.current);
    posicaoAnterior.current = posicao;
    if (!sentido || !area.current || semMovimento()) return;
    const animacoes = [
      ...animarLista(area.current, sentido),
      ...(comDetalhe ? animarDetalhe(area.current, cores.current.anterior) : []),
    ];
    return () => animacoes.forEach((animacao) => animacao.cancel());
  }, [area, posicao, comDetalhe]);
}
