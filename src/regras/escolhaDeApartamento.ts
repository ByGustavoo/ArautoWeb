import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import { FILTRO_DE_CASAS, filtroDaUnidade, listarBlocos, ordenarUnidades } from './unidades';

export const BLOCOS_AO_LADO_DO_TITULO = 5;

const LINHAS_NA_TELA = 7;
const ANDARES_POR_GRUPO = 5;
const COLUNAS = 6;
const MINIMO_DE_COLUNAS = 4;

export interface GrupoDeUnidades {
  rotulo: string;
  unidades: UnidadeResponseDTO[];
}

export interface OpcaoDeBloco {
  valor: string;
  rotulo: string;
}

function numeroDaUnidade(unidade: Unidade): number {
  return Number('casa' in unidade ? unidade.casa : unidade.apartamento);
}

function andarDaUnidade(unidade: Unidade): number {
  return 'casa' in unidade ? 0 : Math.floor(numeroDaUnidade(unidade) / 100);
}

function porAndar(unidades: UnidadeResponseDTO[]): [andar: number, unidades: UnidadeResponseDTO[]][] {
  const andares = new Map<number, UnidadeResponseDTO[]>();
  unidades.forEach((opcao) => {
    const andar = andarDaUnidade(opcao.unidade);
    andares.set(andar, [...(andares.get(andar) ?? []), opcao]);
  });
  return [...andares];
}

function separar<T>(itens: T[], tamanho: number): T[][] {
  return Array.from({ length: Math.ceil(itens.length / tamanho) }, (_, parte) =>
    itens.slice(parte * tamanho, (parte + 1) * tamanho),
  );
}

function juntarPontas(primeiro: string | number, ultimo: string | number): string {
  return primeiro === ultimo ? `${primeiro}` : `${primeiro} a ${ultimo}`;
}

export function listarOpcoesDeBloco(unidades: readonly UnidadeResponseDTO[]): OpcaoDeBloco[] {
  const temCasas = unidades.some(({ unidade }) => 'casa' in unidade);
  return [
    ...listarBlocos(unidades).map((bloco) => ({ valor: bloco, rotulo: `Bloco ${bloco}` })),
    ...(temCasas ? [{ valor: FILTRO_DE_CASAS, rotulo: 'Casas' }] : []),
  ];
}

export function unidadesDoBloco(unidades: readonly UnidadeResponseDTO[], bloco: string): UnidadeResponseDTO[] {
  return ordenarUnidades(unidades.filter(({ unidade }) => filtroDaUnidade(unidade) === bloco));
}

export function contarColunas(unidades: UnidadeResponseDTO[]): number {
  if (unidades.length <= MINIMO_DE_COLUNAS * 3 && porAndar(unidades).length === 1) return MINIMO_DE_COLUNAS;
  const maiorAndar = Math.max(0, ...porAndar(unidades).map(([, doAndar]) => doAndar.length));
  return maiorAndar >= MINIMO_DE_COLUNAS && maiorAndar <= COLUNAS ? maiorAndar : COLUNAS;
}

export function agruparPorAndar(unidades: UnidadeResponseDTO[]): GrupoDeUnidades[] {
  const colunas = contarColunas(unidades);
  const andares = porAndar(unidades);
  const linhas = andares.reduce((total, [, doAndar]) => total + Math.ceil(doAndar.length / colunas), 0);
  if (linhas <= LINHAS_NA_TELA) return [{ rotulo: '', unidades }];

  if (andares.length === 1) {
    const tipo = unidades.some(({ unidade }) => 'casa' in unidade) ? 'Casas' : 'Números';
    return separar(unidades, colunas * LINHAS_NA_TELA).map((parte) => {
      const numeros = parte.map(({ unidade }) => numeroDaUnidade(unidade));
      return { rotulo: `${tipo} ${juntarPontas(numeros[0] ?? 0, numeros.at(-1) ?? 0)}`, unidades: parte };
    });
  }

  const linhasPorAndar = Math.max(...andares.map(([, doAndar]) => Math.ceil(doAndar.length / colunas)));
  const porGrupo = Math.min(ANDARES_POR_GRUPO, Math.max(1, Math.floor(LINHAS_NA_TELA / linhasPorAndar)));
  return separar(andares, porGrupo).map((grupo) => {
    const primeiro = grupo[0]?.[0] ?? 0;
    const ultimo = grupo.at(-1)?.[0] ?? 0;
    return {
      rotulo: `${primeiro === ultimo ? 'Andar' : 'Andares'} ${juntarPontas(primeiro || 'térreo', ultimo)}`,
      unidades: grupo.flatMap(([, doAndar]) => doAndar),
    };
  });
}

export function acharVizinha(tecla: string, atual: number, total: number, colunas: number): number | null {
  const saltos: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: colunas, ArrowUp: -colunas };
  const salto = saltos[tecla];
  if (salto === undefined) return null;
  const destino = atual + salto;
  return destino >= 0 && destino < total ? destino : atual;
}
