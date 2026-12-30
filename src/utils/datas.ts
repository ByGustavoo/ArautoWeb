const MS_POR_DIA = 86_400_000;

function meiaNoiteUtc(data: string): number {
  return Date.parse(`${data.slice(0, 10)}T00:00:00Z`);
}

export function diasEntre(inicio: string, fim: string): number {
  return Math.round((meiaNoiteUtc(fim) - meiaNoiteUtc(inicio)) / MS_POR_DIA);
}

export function minutosEntre(inicio: string, fim: string): number {
  return Math.round((Date.parse(`${fim}Z`) - Date.parse(`${inicio}Z`)) / 60_000);
}

export function somarDias(dia: string, dias: number): string {
  return new Date(meiaNoiteUtc(dia) + dias * MS_POR_DIA).toISOString().slice(0, 10);
}

export function somarHoras(dataHora: string, horas: number): string {
  return new Date(Date.parse(`${dataHora}Z`) + horas * 3_600_000).toISOString().slice(0, 16);
}

export function escreverDataHoraLocal(momento: Date): string {
  const doisDigitos = (numero: number) => String(numero).padStart(2, '0');
  const dia = [momento.getFullYear(), doisDigitos(momento.getMonth() + 1), doisDigitos(momento.getDate())].join('-');
  return `${dia}T${doisDigitos(momento.getHours())}:${doisDigitos(momento.getMinutes())}`;
}

export function formatarHora(dataHora: string): string {
  return dataHora.slice(11, 16);
}

export function formatarHoraCurta(dataHora: string): string {
  return formatarHora(dataHora).replace(':', 'h').replace(/h00$/, 'h');
}

export function formatarDiaMes(data: string): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

const DIAS_CURTOS = ['Dom.', 'Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.'];

function diaDaSemanaCurto(data: string): string {
  return DIAS_CURTOS[new Date(meiaNoiteUtc(data)).getUTCDay()] ?? '';
}

export function formatarDiaCurto(data: string): string {
  return `${diaDaSemanaCurto(data)}, ${formatarDiaMes(data)}`;
}

export function formatarData(data: string): string {
  return `${formatarDiaMes(data)}/${data.slice(0, 4)}`;
}

export function formatarDiaDaVisita(dataHora: string, agora: string): string {
  if (diasEntre(dataHora, agora) === 0) return 'Hoje';
  if (dataHora.slice(0, 4) !== agora.slice(0, 4)) return formatarData(dataHora);
  return `${diaDaSemanaCurto(dataHora)} ${formatarDiaMes(dataHora)}`;
}

export function formatarDiaPorExtenso(dataHora: string): string {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(meiaNoiteUtc(dataHora));
  const dia = texto.replace('-feira', '');
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}`;
}

export function formatarMes(data: string): string {
  const texto = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    meiaNoiteUtc(data),
  );
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}`;
}

export function formatarMomento(dataHora: string, agora: string): string {
  const dias = diasEntre(dataHora, agora);
  const dia = dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : formatarDiaMes(dataHora);
  return `${dia} às ${formatarHora(dataHora)}`;
}

export function escreverDia(dataHora: string, agora: string): string {
  return diasEntre(dataHora, agora) === 0 ? formatarMomento(dataHora, agora) : `em ${formatarData(dataHora)}`;
}

export function escreverMomento(dataHora: string, agora: string): string {
  const momento = formatarMomento(dataHora, agora).replace(' às', ', às');
  return /^\d/.test(momento) ? `em ${momento}` : momento;
}
