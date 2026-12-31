import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import { nomeCombina, nomeParecido } from './buscaDePessoas';
import { unidadeCombina } from './filtroDeUnidades';

const ESPERADOS_QUE_DISPENSAM_BUSCA = 4;

type Esperado = Pick<AutorizacaoResponseDTO, 'nome' | 'unidade'>;

export function precisaDeBusca(esperados: number): boolean {
  return esperados > ESPERADOS_QUE_DISPENSAM_BUSCA;
}

export function ordenarPorNome<Pessoa extends Esperado>(esperados: Pessoa[]): Pessoa[] {
  return [...esperados].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export function procurarEsperados<Pessoa extends Esperado>(esperados: Pessoa[], busca: string): Pessoa[] {
  const procurado = busca.trim();
  if (!procurado) return esperados;
  if (/\d/.test(procurado)) return esperados.filter(({ unidade }) => unidadeCombina(unidade, procurado));
  const exatos = esperados.filter(({ nome }) => nomeCombina(nome, procurado));
  return exatos.length ? exatos : esperados.filter(({ nome }) => nomeParecido(nome, procurado));
}
