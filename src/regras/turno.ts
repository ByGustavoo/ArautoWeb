const MS_POR_MINUTO = 60_000;

export interface AndamentoDoTurno {
  percentual: number;
  minutosRestantes: number;
}

function emMinutos(dataHora: string): number {
  return Date.parse(`${dataHora}:00Z`) / MS_POR_MINUTO;
}

export function calcularAndamento(inicio: string, fim: string, agora: string): AndamentoDoTurno {
  const duracao = emMinutos(fim) - emMinutos(inicio);
  const decorrido = Math.min(Math.max(emMinutos(agora) - emMinutos(inicio), 0), duracao);
  return {
    percentual: duracao > 0 ? Math.round((decorrido / duracao) * 100) : 100,
    minutosRestantes: duracao - decorrido,
  };
}

export function descreverTempoRestante(minutos: number): string {
  if (minutos <= 0) return 'Turno encerrado';
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto === 1 ? 'Falta' : 'Faltam'} ${resto}min`;
  return `${horas === 1 ? 'Falta' : 'Faltam'} ${horas}h${resto ? String(resto).padStart(2, '0') : ''}`;
}
