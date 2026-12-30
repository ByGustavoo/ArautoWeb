import type { Unidade } from '@/types/unidade';
import { placaValida } from '@/utils/placas';
import { pessoaEscolhida } from './escolhaDePessoa';
import type { EscolhaDePessoa } from './escolhaDePessoa';

export const TAMANHO_MAXIMO_DO_NOME = 80;
export const TAMANHO_MAXIMO_DO_MOTIVO = 200;

export interface CadastroRapido {
  nome: string;
  placa: string;
  documento: string;
  unidade: Unidade | null;
}

export type ErrosDoCadastro = Partial<Record<keyof CadastroRapido, string>>;

export function validarCadastro({ nome, placa, documento, unidade }: CadastroRapido): ErrosDoCadastro {
  const erros: ErrosDoCadastro = {};
  if (!nome.trim()) erros.nome = 'Digite o nome.';
  if (!unidade) erros.unidade = 'Escolha a unidade.';
  if (placa.trim() && !placaValida(placa)) erros.placa = 'Use ABC-1234 ou ABC1D23.';
  if (documento.trim() && !/^\d{5,13}[\dX]$/i.test(documento.replace(/^\s*(rg|cpf)\b|[\s./-]/gi, ''))) {
    erros.documento = 'Confira o número.';
  }
  return erros;
}

export function validarQuemLiberou(escolha: EscolhaDePessoa): string | null {
  if (pessoaEscolhida(escolha)) return null;
  return escolha.outraPessoa ? 'Digite o nome de quem deixou entrar.' : 'Marque quem deixou entrar.';
}
