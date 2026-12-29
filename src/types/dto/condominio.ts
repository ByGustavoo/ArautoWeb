interface Autoria {
  por: string;
  em: string;
}

export interface CondominioResponseDTO {
  nome: string;
  cadastro: Autoria;
  mudanca: Autoria | null;
}

export interface MudarNomeDoCondominioRequestDTO {
  nome: string;
}
