import type { EntradasPorDiaResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import { diasEntre } from '@/utils/datas';

const PONTOS_DA_CURVA = 15;
const FOLGA_ABAIXO = 0.82;
const FOLGA_ACIMA = 1.02;
const ENCOMENDAS_POR_LINHA = 7;
const MAXIMO_DE_LINHAS = 2;
const MAXIMO_DE_COLUNAS = 14;
const FOLGA_DO_TRILHO = 1.2;
const MINUTOS_POR_DIA = 1440;

export function agruparMovimento(dias: readonly EntradasPorDiaResponseDTO[], hoje: string): number[] {
  const totais = dias
    .filter(({ dia }) => dia !== hoje.slice(0, 10))
    .map(({ visitantes, entregadores }) => visitantes + entregadores);
  const tamanho = Math.ceil(totais.length / PONTOS_DA_CURVA);
  const medias: number[] = [];
  for (let fim = totais.length; fim > 0; fim -= tamanho) {
    const grupo = totais.slice(Math.max(0, fim - tamanho), fim);
    medias.unshift(grupo.reduce((soma, total) => soma + total, 0) / grupo.length);
  }
  return medias;
}

export function tracarCurva(valores: readonly number[], largura: number, altura: number): string {
  const ultimo = valores.length - 1;
  if (ultimo < 1) return '';
  const menor = Math.min(...valores) * FOLGA_ABAIXO;
  const maior = Math.max(...valores, 1) * FOLGA_ACIMA;
  const passo = largura / ultimo;
  const alturas = valores.map((valor) => altura - ((valor - menor) / (maior - menor)) * altura);
  const inclinacoes = alturas.slice(1).map((y, indice) => y - (alturas[indice] ?? y));
  const tangentes = alturas.map((_, indice) => {
    const antes = inclinacoes[indice - 1];
    const depois = inclinacoes[indice];
    if (antes === undefined || depois === undefined) return antes ?? depois ?? 0;
    return antes * depois <= 0 ? 0 : (2 * antes * depois) / (antes + depois);
  });
  const ponto = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return alturas.reduce((curva, y, indice) => {
    if (indice === 0) return `M${ponto(0, y)}`;
    const x = indice * passo;
    const saida = ponto(x - (passo * 2) / 3, (alturas[indice - 1] ?? y) + (tangentes[indice - 1] ?? 0) / 3);
    const chegada = ponto(x - passo / 3, y - (tangentes[indice] ?? 0) / 3);
    return `${curva}C${saida} ${chegada} ${ponto(x, y)}`;
  }, '');
}

export function medirTrilho(atual: number, normal: number): { atual: number; normal: number } {
  const fim = Math.max(atual, normal, 1) * FOLGA_DO_TRILHO;
  return { atual: (atual / fim) * 100, normal: (normal / fim) * 100 };
}

export function arrumarQuadrados(total: number): { colunas: number; linhas: number } | null {
  const colunas = total <= ENCOMENDAS_POR_LINHA * MAXIMO_DE_LINHAS ? ENCOMENDAS_POR_LINHA : MAXIMO_DE_COLUNAS;
  const linhas = Math.ceil(total / colunas);
  return linhas > MAXIMO_DE_LINHAS ? null : { colunas, linhas };
}

export function posicionarNoPeriodo(dataHora: string, { inicio, fim }: PeriodoRequestDTO): number {
  const minutos = Number(dataHora.slice(11, 13)) * 60 + Number(dataHora.slice(14, 16));
  return ((diasEntre(inicio, dataHora) + minutos / MINUTOS_POR_DIA) / (diasEntre(inicio, fim) + 1)) * 100;
}
