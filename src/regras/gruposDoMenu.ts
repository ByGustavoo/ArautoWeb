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
