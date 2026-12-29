import { normalizarTexto } from '@/utils/normalizarTexto';

export interface TelaConhecida {
  rotulo: string;
  destino: string;
}

const DISTANCIA_ACEITA = 0.4;
const PESO_DO_ULTIMO_TRECHO = 0.1;
const TAMANHO_MAXIMO = 60;

function decodificar(caminho: string): string {
  try {
    return decodeURIComponent(caminho);
  } catch {
    return caminho;
  }
}

function separarTrechos(caminho: string): string[] {
  return normalizarTexto(decodificar(caminho)).split('/').filter(Boolean);
}

function contarEdicoes(a: string, b: string): number {
  let anterior = Array.from({ length: b.length + 1 }, (_, coluna) => coluna);
  for (let linha = 1; linha <= a.length; linha += 1) {
    const atual = [linha];
    for (let coluna = 1; coluna <= b.length; coluna += 1) {
      const troca = (anterior[coluna - 1] ?? 0) + (a[linha - 1] === b[coluna - 1] ? 0 : 1);
      atual.push(Math.min(troca, (anterior[coluna] ?? 0) + 1, (atual[coluna - 1] ?? 0) + 1));
    }
    anterior = atual;
  }
  return anterior[b.length] ?? 0;
}

function medirDistancia(a: string, b: string): number {
  return contarEdicoes(a, b) / Math.max(a.length, b.length, 1);
}

export function descreverEndereco(caminho: string): string {
  const endereco = decodificar(caminho);
  return endereco.length > TAMANHO_MAXIMO ? `${endereco.slice(0, TAMANHO_MAXIMO)}…` : endereco;
}

export function sugerirTela<T extends TelaConhecida>(caminho: string, telas: readonly T[]): T | null {
  const pedido = separarTrechos(caminho.slice(0, 200));
  const ultimoPedido = pedido.at(-1);
  if (!ultimoPedido) return null;

  let melhor: { tela: T; distancia: number } | null = null;
  for (const tela of telas) {
    const trechos = separarTrechos(tela.destino);
    const distancia = Math.min(
      medirDistancia(pedido.join('/'), trechos.join('/')),
      medirDistancia(ultimoPedido, trechos.at(-1) ?? '') + PESO_DO_ULTIMO_TRECHO,
    );
    if (distancia <= DISTANCIA_ACEITA && (!melhor || distancia < melhor.distancia)) melhor = { tela, distancia };
  }
  return melhor?.tela ?? null;
}
