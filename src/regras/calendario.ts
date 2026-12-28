import { somarDias } from '@/utils/datas';

const DIAS_DA_SEMANA = 7;

function posicaoNaSemana(dia: string): number {
  return new Date(`${dia}T00:00:00Z`).getUTCDay();
}

export function mesDe(dia: string): string {
  return dia.slice(0, 7);
}

function ultimoDiaDoMes(mes: string): string {
  return somarDias(`${mesDe(somarDias(`${mes}-01`, 31))}-01`, -1);
}

export function semanasDoMes(mes: string): (string | null)[][] {
  const primeiro = `${mes}-01`;
  const total = Number(ultimoDiaDoMes(mes).slice(8));
  const casas: (string | null)[] = [
    ...Array.from({ length: posicaoNaSemana(primeiro) }, () => null),
    ...Array.from({ length: total }, (_, indice) => somarDias(primeiro, indice)),
  ];
  while (casas.length % DIAS_DA_SEMANA > 0) casas.push(null);
  return Array.from({ length: casas.length / DIAS_DA_SEMANA }, (_, semana) =>
    casas.slice(semana * DIAS_DA_SEMANA, (semana + 1) * DIAS_DA_SEMANA),
  );
}

export function mudarMes(dia: string, sentido: -1 | 1): string {
  const mes =
    sentido === 1 ? mesDe(somarDias(ultimoDiaDoMes(mesDe(dia)), 1)) : mesDe(somarDias(`${mesDe(dia)}-01`, -1));
  const mesmoDia = `${mes}-${dia.slice(8)}`;
  const ultimo = ultimoDiaDoMes(mes);
  return mesmoDia > ultimo ? ultimo : mesmoDia;
}

export function limitarDia(dia: string, primeiroDia: string | null, ultimoDia: string): string {
  if (dia > ultimoDia) return ultimoDia;
  return primeiroDia && dia < primeiroDia ? primeiroDia : dia;
}

export function moverPeloTeclado(dia: string, tecla: string): string | null {
  const posicao = posicaoNaSemana(dia);
  switch (tecla) {
    case 'ArrowLeft':
      return somarDias(dia, -1);
    case 'ArrowRight':
      return somarDias(dia, 1);
    case 'ArrowUp':
      return somarDias(dia, -DIAS_DA_SEMANA);
    case 'ArrowDown':
      return somarDias(dia, DIAS_DA_SEMANA);
    case 'Home':
      return somarDias(dia, -posicao);
    case 'End':
      return somarDias(dia, DIAS_DA_SEMANA - 1 - posicao);
    case 'PageUp':
      return mudarMes(dia, -1);
    case 'PageDown':
      return mudarMes(dia, 1);
    default:
      return null;
  }
}

export function lerDiaDoEndereco(pedido: string | null, hoje: string): string {
  if (!pedido || !/^\d{4}-\d{2}-\d{2}$/.test(pedido) || pedido > hoje) return hoje;
  const data = new Date(`${pedido}T00:00:00Z`);
  const existe = !Number.isNaN(data.getTime()) && data.toISOString().startsWith(pedido);
  return existe ? pedido : hoje;
}
