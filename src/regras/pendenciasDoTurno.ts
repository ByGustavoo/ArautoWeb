import type { ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import { formatarMomento } from '@/utils/datas';
import { DIAS_PARA_DESTACAR_ENCOMENDA } from './encomendas';

interface Pendencia {
  titulo: string;
  detalhe: string | null;
}

export function descreverRecados(
  { recadosEmAberto, recadoMaisNovo }: Pick<ResumoPortariaResponseDTO, 'recadosEmAberto' | 'recadoMaisNovo'>,
  agora: string,
): Pendencia {
  if (!recadosEmAberto || !recadoMaisNovo) return { titulo: 'Nenhum recado para resolver', detalhe: null };
  const momento = formatarMomento(recadoMaisNovo, agora);
  return recadosEmAberto === 1
    ? { titulo: '1 recado para resolver', detalhe: `É de ${momento}` }
    : { titulo: `${recadosEmAberto} recados para resolver`, detalhe: `O mais novo é de ${momento}` };
}

export function descreverEncomendas(pendentes: number, paradas: number): Pendencia {
  if (!pendentes) return { titulo: 'Nenhuma encomenda para retirar', detalhe: null };
  return {
    titulo: `${pendentes} ${pendentes === 1 ? 'encomenda' : 'encomendas'} para retirar`,
    detalhe: paradas
      ? `${paradas} ${paradas === 1 ? 'parada' : 'paradas'} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais`
      : null,
  };
}
