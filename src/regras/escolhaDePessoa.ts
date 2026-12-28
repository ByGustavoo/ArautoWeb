export interface EscolhaDePessoa {
  escolhido: string | null;
  outraPessoa: boolean;
  nomeDaOutra: string;
}

export const NINGUEM_ESCOLHIDO: EscolhaDePessoa = { escolhido: null, outraPessoa: false, nomeDaOutra: '' };

export function pessoaEscolhida({ escolhido, outraPessoa, nomeDaOutra }: EscolhaDePessoa): string | null {
  return outraPessoa ? nomeDaOutra.trim() || null : escolhido;
}
