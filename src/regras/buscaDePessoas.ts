import { normalizarPlaca } from '@/utils/placas';
import { normalizarTexto } from '@/utils/normalizarTexto';

const LETRAS_MINIMAS_PARA_PARECIDO = 4;
const LETRAS_MINIMAS_DA_PLACA = 3;

function palavras(texto: string): string[] {
  return normalizarTexto(texto).split(/\s+/).filter(Boolean);
}

function distancia(a: string, b: string): number {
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

function palavraParecida(procurada: string, palavra: string): boolean {
  if (palavra.startsWith(procurada)) return true;
  if (procurada.length < LETRAS_MINIMAS_PARA_PARECIDO || palavra[0] !== procurada[0]) return false;
  return [-1, 0, 1].some((folga) => distancia(procurada, palavra.slice(0, procurada.length + folga)) <= 1);
}

export function ehBuscaPorPlaca(busca: string): boolean {
  return /\d/.test(busca);
}

export function placaCombina(placa: string | null, busca: string): boolean {
  const procurada = normalizarPlaca(busca);
  if (!placa || procurada.length < LETRAS_MINIMAS_DA_PLACA) return false;
  const inteira = normalizarPlaca(placa);
  return ehBuscaPorPlaca(busca) ? inteira.includes(procurada) : inteira.startsWith(procurada);
}

export function nomeCombina(nome: string, busca: string): boolean {
  const procuradas = palavras(busca);
  const doNome = palavras(nome);
  return procuradas.length > 0 && procuradas.every((procurada) => doNome.some((palavra) => palavra.startsWith(procurada)));
}

export function nomeParecido(nome: string, busca: string): boolean {
  const procuradas = palavras(busca);
  const doNome = palavras(nome);
  return (
    procuradas.length > 0 &&
    procuradas.every((procurada) => doNome.some((palavra) => palavraParecida(procurada, palavra)))
  );
}

export function primeiroNomeParecido(nome: string, busca: string): boolean {
  const [procurado] = palavras(busca);
  const [primeiro] = palavras(nome);
  return Boolean(procurado && primeiro && palavraParecida(procurado, primeiro));
}
