import { DIAS_PARA_DESTACAR_ENCOMENDA } from './encomendas';

export interface TotaisDosAvisos {
  pedidosDeSenha: number;
  encomendasParadas: number;
}

const contar = (total: number, singular: string, plural: string) => `${total} ${total === 1 ? singular : plural}`;

const contarPedidos = (total: number) => contar(total, 'pedido de senha', 'pedidos de senha');
const contarParadas = (total: number) => contar(total, 'encomenda parada', 'encomendas paradas');

export function descreverAvisos({ pedidosDeSenha, encomendasParadas }: TotaisDosAvisos): string {
  if (pedidosDeSenha && encomendasParadas) return `${pedidosDeSenha + encomendasParadas} avisos`;
  if (pedidosDeSenha) return contarPedidos(pedidosDeSenha);
  return encomendasParadas ? contarParadas(encomendasParadas) : 'Nenhum aviso';
}

export function explicarAvisos({ pedidosDeSenha, encomendasParadas }: TotaisDosAvisos): string {
  if (pedidosDeSenha && encomendasParadas) {
    return `${contarPedidos(pedidosDeSenha)} e ${contarParadas(encomendasParadas)}.`;
  }
  if (pedidosDeSenha) return 'Confirme com a pessoa antes de gerar a senha.';
  if (!encomendasParadas) return `Encomendas paradas há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais aparecem aqui.`;
  const chegada = encomendasParadas === 1 ? 'Chegou' : 'Chegaram';
  return `${chegada} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais. Interfone para avisar.`;
}
