import type { CondominioResponseDTO } from '@/types/dto/condominio';
import { escreverDia } from '@/utils/datas';

export const TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO = 60;
const TAMANHO_MINIMO = 3;

export function limparNomeDoCondominio(nome: string): string {
  return nome.trim().replace(/\s+/g, ' ');
}

export function validarNomeDoCondominio(nome: string): string | null {
  const limpo = limparNomeDoCondominio(nome);
  if (!limpo) return 'Informe o nome.';
  if (limpo.length < TAMANHO_MINIMO) return `Use pelo menos ${TAMANHO_MINIMO} letras.`;
  if (limpo.length > TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO) {
    return `Use até ${TAMANHO_MAXIMO_DO_NOME_DO_CONDOMINIO} letras.`;
  }
  return null;
}

export function descreverNomeAtual({ cadastro, mudanca }: CondominioResponseDTO, agora: string): string {
  const { por, em } = mudanca ?? cadastro;
  return `${mudanca ? 'Mudado' : 'Cadastrado'} por ${por} ${escreverDia(em, agora)}`;
}
