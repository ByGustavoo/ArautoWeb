import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import { formatarHora } from '@/utils/datas';
import { mesmoNome } from '@/utils/mesmaPessoa';

export interface TentativaDeEntrada {
  bloqueio: Pick<BloqueioResponseDTO, 'nome' | 'placa' | 'bloqueadoPor'>;
  nome: string;
  tentativas: number;
  em: string;
}

function descreverQuemTentou({ nome, placa }: TentativaDeEntrada['bloqueio'], quemTentou: string): string {
  return placa && !mesmoNome(nome, quemTentou) ? `O veículo ${placa}` : quemTentou;
}

function descreverQuemAvisar(bloqueadoPor: string): string {
  const [nome = bloqueadoPor, cargo] = bloqueadoPor.split(', ');
  if (cargo === 'síndica') return 'a síndica';
  if (cargo === 'síndico') return 'o síndico';
  return nome;
}

export function escreverAvisoDeBloqueio({ bloqueio, nome, tentativas, em }: TentativaDeEntrada): string {
  const hora = formatarHora(em);
  const quando = tentativas === 1 ? `às ${hora}` : `${tentativas} vezes, a última às ${hora}`;
  const quem = descreverQuemTentou(bloqueio, nome);
  return `${quem} tem bloqueio e tentou entrar ${quando}. Se voltar, avise ${descreverQuemAvisar(bloqueio.bloqueadoPor)}.`;
}
