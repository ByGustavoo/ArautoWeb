const MS_POR_DIA = 86_400_000;

function meiaNoiteUtc(data: string): number {
  return Date.parse(`${data.slice(0, 10)}T00:00:00Z`);
}

export function diasEntre(inicio: string, fim: string): number {
  return Math.round((meiaNoiteUtc(fim) - meiaNoiteUtc(inicio)) / MS_POR_DIA);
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

export function formatarAgora(dataHora: string): string {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(meiaNoiteUtc(dataHora));
  const dia = texto.replace('-feira', '');
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${formatarHora(dataHora)}`;
}

export function formatarMomento(dataHora: string, agora: string): string {
  const dias = diasEntre(dataHora, agora);
  const dia = dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : formatarDiaMes(dataHora);
  return `${dia} às ${formatarHora(dataHora)}`;
}
