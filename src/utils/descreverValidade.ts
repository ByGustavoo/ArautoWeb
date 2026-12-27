import type { ValidadeAutorizacao } from '@/types/dto/portaria';
import { formatarDiaMes } from './datas';

const DIAS_DA_SEMANA = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];

export function descreverValidade(validade: ValidadeAutorizacao, hoje: string): string {
  if (validade.tipo === 'UM_DIA') {
    return validade.dia === hoje.slice(0, 10) ? 'só hoje' : `só em ${formatarDiaMes(validade.dia)}`;
  }
  if (validade.tipo === 'PERIODO') {
    const mesmoMes = validade.inicio.slice(0, 7) === validade.fim.slice(0, 7);
    const inicio = mesmoMes ? validade.inicio.slice(8, 10) : formatarDiaMes(validade.inicio);
    return `${inicio} a ${formatarDiaMes(validade.fim)}`;
  }
  return new Intl.ListFormat('pt-BR').format(validade.dias.map((dia) => DIAS_DA_SEMANA[dia] ?? ''));
}
