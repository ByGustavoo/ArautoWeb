import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { EncomendaResponseDTO } from '@/types/dto/portaria';
import type { PaginaDaUnidadeResponseDTO } from '@/types/dto/unidades';
import { diasEntre, formatarDiaMes } from '@/utils/datas';
import { descreverVolumes } from './encomendas';
import { descreverTipo } from './entradas';

export type FiltroDoMovimento = 'TUDO' | 'ENTRADAS' | 'ENCOMENDAS';

export interface ItemDoMovimento {
  id: string;
  tipo: 'ENTRADA' | 'NEGADA' | 'CHEGADA' | 'RETIRADA';
  dataHora: string;
  titulo: string;
  detalhe: string;
  idParaEntregar: number | null;
}

function descreverEntrada(entrada: RegistroDeEntradaResponseDTO): ItemDoMovimento {
  const { id, nome, dataHora, situacao, liberadoPor, autorizacao, motivo } = entrada;
  const base = { id: `entrada-${id}`, dataHora, idParaEntregar: null };
  const tipo = descreverTipo(entrada);
  if (situacao === 'NEGADA') {
    return { ...base, tipo: 'NEGADA', titulo: `${nome} não entrou`, detalhe: `${tipo}. ${motivo ?? 'Sem motivo informado'}` };
  }
  const liberacao = autorizacao ? ', com autorização' : liberadoPor ? `, entrada liberada por ${liberadoPor}` : '';
  return { ...base, tipo: 'ENTRADA', titulo: `${nome} entrou`, detalhe: `${tipo}${liberacao}` };
}

function descreverChegada(encomenda: EncomendaResponseDTO, pendente: boolean): ItemDoMovimento {
  const { id, volumes, chegada, transportadora, destinatario } = encomenda;
  const situacao = volumes === 1 ? 'ainda não retirada' : 'ainda não retiradas';
  return {
    id: `chegada-${id}`,
    tipo: 'CHEGADA',
    dataHora: chegada,
    titulo: `${volumes === 1 ? 'Chegou' : 'Chegaram'} ${descreverVolumes(encomenda)}`,
    detalhe: `${transportadora ?? `Para ${destinatario}`}${pendente ? `, ${situacao}` : ''}`,
    idParaEntregar: pendente ? id : null,
  };
}

export function montarMovimento({
  entradas,
  encomendasPendentes,
  encomendasRetiradas,
}: Pick<
  PaginaDaUnidadeResponseDTO,
  'entradas' | 'encomendasPendentes' | 'encomendasRetiradas'
>): ItemDoMovimento[] {
  return [
    ...entradas.filter(({ situacao }) => situacao !== 'ANULADA').map(descreverEntrada),
    ...encomendasPendentes.map((encomenda) => descreverChegada(encomenda, true)),
    ...encomendasRetiradas.flatMap((retirada) => [
      {
        id: `retirada-${retirada.id}`,
        tipo: 'RETIRADA' as const,
        dataHora: retirada.retiradaEm,
        titulo: `${retirada.retiradaPor} retirou ${descreverVolumes(retirada)}`,
        detalhe: retirada.transportadora ?? `Para ${retirada.destinatario}`,
        idParaEntregar: null,
      },
      descreverChegada(retirada, false),
    ]),
  ].sort((a, b) => b.dataHora.localeCompare(a.dataHora));
}

export function filtrarMovimento(itens: ItemDoMovimento[], filtro: FiltroDoMovimento): ItemDoMovimento[] {
  if (filtro === 'TUDO') return itens;
  return itens.filter(({ tipo }) => (tipo === 'ENTRADA' || tipo === 'NEGADA') === (filtro === 'ENTRADAS'));
}

export function nomearDiaDoMovimento(dataHora: string, agora: string): string {
  return ['Hoje', 'Ontem'][diasEntre(dataHora, agora)] ?? formatarDiaMes(dataHora);
}
