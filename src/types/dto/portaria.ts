import type { Unidade } from '@/types/unidade';
import type { PedidoDeSenhaResponseDTO } from './usuario';

export type TipoPessoa = 'VISITANTE' | 'ENTREGADOR';

export interface EntradaResponseDTO {
  id: number;
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  placa: string | null;
  unidade: Unidade;
  dataHora: string;
}

export type ValidadeAutorizacao =
  | { tipo: 'UM_DIA'; dia: string }
  | { tipo: 'PERIODO'; inicio: string; fim: string }
  | { tipo: 'DIAS_DA_SEMANA'; dias: number[] };

export interface AutorizacaoResponseDTO {
  id: number;
  nome: string;
  placa: string | null;
  unidade: Unidade;
  validade: ValidadeAutorizacao;
  quemPediu: string;
  registradaPor: string;
  registradaEm: string;
  alteracao: { por: string; em: string } | null;
  entrouEm: string | null;
}

export interface EncomendaResponseDTO {
  id: number;
  unidade: Unidade;
  destinatario: string;
  volumes: number;
  descricao: string | null;
  transportadora: string | null;
  chegada: string;
  recebidaPor: string;
}

export interface EncomendaPendenteResponseDTO extends EncomendaResponseDTO {
  ramal: string;
  diasParada: number;
}

export type CategoriaRecado = 'SEGURANCA' | 'MANUTENCAO' | 'ENCOMENDA' | 'OUTRA';

export interface RecadoResponseDTO {
  id: number;
  categoria: CategoriaRecado;
  texto: string;
  autor: string;
  dataHora: string;
  lido: boolean;
}

export interface TurnoResponseDTO {
  idPorteiro: string;
  porteiro: string;
  inicio: string;
  fim: string;
  proximoPorteiro: string | null;
}

export interface PainelPortariaResponseDTO {
  autorizacoesDeHoje: AutorizacaoResponseDTO[];
  entradasDeHoje: EntradaResponseDTO[];
  recadosEmAberto: RecadoResponseDTO[];
  encomendasPendentes: EncomendaPendenteResponseDTO[];
}

export interface ResumoPortariaResponseDTO {
  encomendasPendentes: number;
  encomendasParadas: EncomendaPendenteResponseDTO[];
  recadosEmAberto: number;
  recadosNaoLidos: number;
  turnoAtual: TurnoResponseDTO | null;
  pedidosDeSenha: PedidoDeSenhaResponseDTO[];
}
