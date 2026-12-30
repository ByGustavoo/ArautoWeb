import type { Apartamento } from '@/types/unidade';

export interface VisitaDaMaquete {
  nome: string;
  unidade: Apartamento;
  morador: string;
  veiculo: { cor: string; furgao?: boolean };
  vaga: number;
}

export const UNIDADE_DA_ENCOMENDA: Apartamento = { bloco: 'A', apartamento: '502' };

export const VISITAS_DA_MAQUETE: VisitaDaMaquete[] = [
  { nome: 'Marina Teles', unidade: { bloco: 'B', apartamento: '304' }, morador: 'Renata Dias', veiculo: { cor: '#ef5a5f' }, vaga: 14.75 },
  { nome: 'Diego Ramos', unidade: { bloco: 'A', apartamento: '502' }, morador: 'Paulo Reis', veiculo: { cor: '#f7c04a', furgao: true }, vaga: 16.1 },
  { nome: 'Patrícia Lemos', unidade: { bloco: 'C', apartamento: '201' }, morador: 'Regina Vasques', veiculo: { cor: '#4d74f5' }, vaga: 17.45 },
];
