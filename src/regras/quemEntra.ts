import type { QuemPodeEntrarResponseDTO } from '@/types/dto/sessao';

export type Arrumacao = 'folgada' | 'justa' | 'colunas' | 'cheia';

export function arrumarNomes(total: number): Arrumacao {
  if (total <= 4) return 'folgada';
  if (total === 5) return 'justa';
  return total <= 12 ? 'colunas' : 'cheia';
}

export interface GrupoDePessoas {
  titulo: string;
  pessoas: QuemPodeEntrarResponseDTO[];
}

export function separarPorPerfil(quemPodeEntrar: readonly QuemPodeEntrarResponseDTO[]): GrupoDePessoas[] {
  const porteiros = quemPodeEntrar.filter(({ perfil }) => perfil === 'PORTEIRO');
  const sindicos = quemPodeEntrar.filter(({ perfil }) => perfil === 'SINDICO');
  return [
    { titulo: 'Portaria', pessoas: porteiros },
    { titulo: sindicos.length > 1 ? 'Síndicos' : 'Síndico', pessoas: sindicos },
  ].filter(({ pessoas }) => pessoas.length > 0);
}
