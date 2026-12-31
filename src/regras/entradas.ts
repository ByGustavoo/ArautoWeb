import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { diasEntre, formatarDiaMes, formatarDiaPorExtenso, formatarHora, minutosEntre } from '@/utils/datas';
import { nomeCombina, placaCombina } from './buscaDePessoas';

export const MINUTOS_PARA_ANULAR = 10;

export type FiltroDeEntradas = 'TODAS' | 'VISITANTES' | 'ENTREGADORES' | 'OUTRAS';

const PASSA_NO_FILTRO: Record<FiltroDeEntradas, (entrada: RegistroDeEntradaResponseDTO) => boolean> = {
  TODAS: () => true,
  VISITANTES: ({ situacao, tipo }) => situacao === 'REGISTRADA' && tipo === 'VISITANTE',
  ENTREGADORES: ({ situacao, tipo }) => situacao === 'REGISTRADA' && tipo === 'ENTREGADOR',
  OUTRAS: ({ situacao }) => situacao !== 'REGISTRADA',
};

export function filtrarEntradas(
  entradas: RegistroDeEntradaResponseDTO[],
  filtro: FiltroDeEntradas,
  busca = '',
): RegistroDeEntradaResponseDTO[] {
  return entradas.filter(
    (entrada) =>
      PASSA_NO_FILTRO[filtro](entrada) &&
      (!busca.trim() || nomeCombina(entrada.nome, busca) || placaCombina(entrada.placa, busca)),
  );
}

export function resumirEntradas(entradas: RegistroDeEntradaResponseDTO[]): string {
  const contar = (procurada: RegistroDeEntradaResponseDTO['situacao']) =>
    entradas.filter(({ situacao }) => situacao === procurada).length;
  const feitas = contar('REGISTRADA');
  const negadas = contar('NEGADA');
  const anuladas = contar('ANULADA');
  return new Intl.ListFormat('pt-BR').format([
    feitas === 0 ? 'Ninguém entrou' : `${feitas} ${feitas === 1 ? 'pessoa entrou' : 'pessoas entraram'}`,
    ...(negadas ? [`${negadas} ${negadas === 1 ? 'foi barrada' : 'foram barradas'}`] : []),
    ...(anuladas ? [`${anuladas} ${anuladas === 1 ? 'foi registrada' : 'foram registradas'} por engano`] : []),
  ]);
}

export function descreverTipo({ tipo, empresa }: Pick<RegistroDeEntradaResponseDTO, 'tipo' | 'empresa'>): string {
  if (tipo === 'VISITANTE') return 'Visitante';
  return empresa ? `Entregador, ${empresa}` : 'Entregador';
}

export type TomDaEntrada = 'visitante' | 'entregador' | 'negada' | 'anulada';

export function tomDaEntrada({ tipo, situacao }: Pick<RegistroDeEntradaResponseDTO, 'tipo' | 'situacao'>): TomDaEntrada {
  if (situacao === 'NEGADA') return 'negada';
  if (situacao === 'ANULADA') return 'anulada';
  return tipo === 'VISITANTE' ? 'visitante' : 'entregador';
}

export interface EntradasDaHora {
  hora: string;
  entradas: RegistroDeEntradaResponseDTO[];
}

export function agruparPorHora(entradas: RegistroDeEntradaResponseDTO[]): EntradasDaHora[] {
  return entradas.reduce<EntradasDaHora[]>((grupos, entrada) => {
    const hora = `${Number(entrada.dataHora.slice(11, 13))}h`;
    const atual = grupos.at(-1);
    if (atual?.hora === hora) atual.entradas.push(entrada);
    else grupos.push({ hora, entradas: [entrada] });
    return grupos;
  }, []);
}

export function descreverSemEscolha(
  { id }: Pick<RegistroDeEntradaResponseDTO, 'id'>,
  entradasDoDia: Pick<RegistroDeEntradaResponseDTO, 'id' | 'situacao'>[],
): string {
  const ultima = entradasDoDia.find(({ situacao }) => situacao === 'REGISTRADA');
  return ultima?.id === id ? 'Última entrada do dia' : 'Mais recente da lista';
}

export function separarDiaDasEntradas(dia: string, hoje: string) {
  const relativo = ['Hoje', 'Ontem'][diasEntre(dia, hoje)] ?? null;
  const [semana = '', data = ''] = formatarDiaPorExtenso(dia).split(', ');
  return { relativo, semana: relativo ? semana.toLowerCase() : semana, data };
}

export function nomearEntradasDoDia(dia: string, hoje: string): string {
  const relativo = ['hoje', 'ontem'][diasEntre(dia, hoje)];
  return `Entradas de ${relativo ?? formatarDiaMes(dia)}`;
}

export function descreverQuandoAnulou(anuladaEm: string, dataHoraDaEntrada: string): string {
  const hora = `às ${formatarHora(anuladaEm)}`;
  return diasEntre(dataHoraDaEntrada, anuladaEm) === 0
    ? `Anulada ${hora}`
    : `Anulada em ${formatarDiaMes(anuladaEm)}, ${hora}`;
}

export interface SituacaoDaAnulacao {
  pode: boolean;
  explicacao: string;
}

export function situacaoDaAnulacao(
  { situacao, dataHora, porteiro }: Pick<RegistroDeEntradaResponseDTO, 'situacao' | 'dataHora' | 'porteiro'>,
  { nome, perfil }: Pick<UsuarioResponseDTO, 'nome' | 'perfil'>,
  agora: string,
): SituacaoDaAnulacao {
  if (situacao !== 'REGISTRADA') return { pode: false, explicacao: 'Só uma entrada registrada pode ser anulada.' };
  if (perfil === 'SINDICO') {
    return { pode: true, explicacao: 'Foi registrada errado? Depois de anulada, ela continua na lista.' };
  }
  if (porteiro !== nome) return { pode: false, explicacao: 'Só quem registrou ou o síndico pode anular esta entrada.' };
  const restam = MINUTOS_PARA_ANULAR - minutosEntre(dataHora, agora);
  if (restam <= 0) {
    return {
      pode: false,
      explicacao: `O prazo de ${MINUTOS_PARA_ANULAR} minutos para anular acabou. Agora, só o síndico.`,
    };
  }
  const prazo = `${restam} ${restam === 1 ? 'minuto' : 'minutos'}`;
  return { pode: true, explicacao: `Registrou errado? Anule em até ${prazo}. Depois, só o síndico.` };
}
