import type { CoresDoEntregador } from '@/components/login/maquete/duasRodas';
import type { Apartamento } from '@/types/unidade';

export interface VisitaDaMaquete {
  nome: string;
  unidade: Apartamento;
  morador: string;
  veiculo: { cor: string; furgao?: boolean };
  vaga: number;
}

export interface EntregaDaMaquete {
  oQueE: string;
  unidade: Apartamento;
  espera: string;
  resposta: string;
  cores: CoresDoEntregador;
}

export const ENTREGAS_DA_MAQUETE: EntregaDaMaquete[] = [
  {
    oQueE: 'Encomenda',
    unidade: { bloco: 'A', apartamento: '502' },
    espera: 'Chegando na portaria',
    resposta: 'Guardada na portaria',
    cores: { moto: '#2b4ee6', jaqueta: '#ffb224', capacete: '#f4f6fc', carga: '#2b4ee6', levaNasCostas: false },
  },
  {
    oQueE: 'Comida',
    unidade: { bloco: 'C', apartamento: '201' },
    espera: 'Avisando Regina Vasques',
    resposta: 'Regina vai descer',
    cores: { moto: '#d92d3a', jaqueta: '#e5303d', capacete: '#e5303d', carga: '#e5303d', levaNasCostas: true },
  },
];

export const VISITAS_DA_MAQUETE: VisitaDaMaquete[] = [
  { nome: 'Marina Teles', unidade: { bloco: 'B', apartamento: '304' }, morador: 'Renata Dias', veiculo: { cor: '#ef5a5f' }, vaga: 14.75 },
  { nome: 'Diego Ramos', unidade: { bloco: 'A', apartamento: '502' }, morador: 'Paulo Reis', veiculo: { cor: '#f7c04a', furgao: true }, vaga: 16.1 },
  { nome: 'Patrícia Lemos', unidade: { bloco: 'C', apartamento: '201' }, morador: 'Regina Vasques', veiculo: { cor: '#4d74f5' }, vaga: 17.45 },
];
