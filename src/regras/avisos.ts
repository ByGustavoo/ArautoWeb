import { DIAS_PARA_DESTACAR_ENCOMENDA } from './encomendas';

export function descreverAvisos(encomendasParadas: number): string {
  if (!encomendasParadas) return 'Nenhum aviso';
  return `${encomendasParadas} ${encomendasParadas === 1 ? 'encomenda parada' : 'encomendas paradas'}`;
}

export function explicarAvisos(encomendasParadas: number): string {
  if (!encomendasParadas) return `Encomendas paradas há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais aparecem aqui.`;
  const chegada = encomendasParadas === 1 ? 'Chegou' : 'Chegaram';
  return `${chegada} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais. Interfone para avisar.`;
}
