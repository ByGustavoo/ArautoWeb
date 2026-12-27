export interface Apartamento {
  bloco: string;
  apartamento: string;
}

export interface Casa {
  casa: string;
}

export type Unidade = Apartamento | Casa;
