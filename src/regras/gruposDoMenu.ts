import type { ItemNavegacao, SecaoNavegacao } from '@/constants/navegacao';
import type { ResumoPortariaResponseDTO } from '@/types/dto/portaria';

export type GruposAbertos = Record<string, boolean>;

export function contarAvisos(resumo: ResumoPortariaResponseDTO | null, itens: ItemNavegacao[]): number {
  return itens.reduce((total, { contagem }) => {
    const valor = contagem ? resumo?.[contagem] : 0;
    return total + (Array.isArray(valor) ? valor.length : (valor ?? 0));
  }, 0);
}

export function grupoEstaAberto(
  { rotulo, comecaAberto }: NonNullable<SecaoNavegacao['grupo']>,
  guardados: GruposAbertos,
  comTelaAtual: boolean,
): boolean {
  return guardados[rotulo] ?? (comecaAberto || comTelaAtual);
}

export function ordenarCascata(secoes: SecaoNavegacao[]): { inicios: number[]; ultima: number } {
  let proxima = 1;
  const inicios = secoes.map(({ grupo, itens }) => {
    const inicio = proxima;
    proxima += itens.length + (grupo ? 1 : 0);
    return inicio;
  });
  return { inicios, ultima: proxima - 1 };
}
