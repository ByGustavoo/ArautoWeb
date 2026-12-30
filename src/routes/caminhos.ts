import type { TipoPessoa } from '@/types/dto/portaria';
import type { PerfilUsuario } from '@/types/dto/usuario';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';

export const caminhos = {
  login: '/login',
  pedirSenha: '/login/nova-senha',
  portaria: '/portaria',
  consulta: '/portaria/consulta',
  registrarEntrada: '/portaria/registrar',
  dashboard: '/dashboard',
  entradas: '/entradas',
  encomendas: '/encomendas',
  autorizacoes: '/autorizacoes',
  passagemDeTurno: '/passagem-de-turno',
  unidades: '/unidades',
  unidade: '/unidades/:unidade',
  importar: '/importar',
  relatorios: '/relatorios',
  registroDeAcoes: '/registro-de-acoes',
  usuarios: '/usuarios',
  condominio: '/condominio',
} as const;

export function telaInicial(perfil: PerfilUsuario): string {
  return perfil === 'SINDICO' ? caminhos.dashboard : caminhos.portaria;
}

export function caminhoDaConsulta(busca: string): string {
  return `${caminhos.consulta}?${new URLSearchParams({ busca })}`;
}

export function caminhoDoRegistro(tipo: TipoPessoa): string {
  return `${caminhos.registrarEntrada}?tipo=${tipo.toLowerCase()}`;
}

export function caminhoDoRegistroAutorizado(idAutorizacao: number): string {
  return `${caminhos.registrarEntrada}?autorizacao=${idAutorizacao}`;
}

export const FILTRO_DAS_OUTRAS = 'outras';

export function caminhoDasNegadas(dia: string): string {
  return `${caminhos.entradas}?dia=${dia}&filtro=${FILTRO_DAS_OUTRAS}`;
}

export function caminhoDasEncomendas(painel: 'entrega' | 'chegada', idEncomenda?: number): string {
  const encomenda = idEncomenda ? `&encomenda=${idEncomenda}` : '';
  return `${caminhos.encomendas}?painel=${painel}${encomenda}`;
}

export interface EstadoDasUnidades {
  excluida: string;
}

export interface EstadoDosUsuarios {
  idUsuario: string;
}

export function caminhoDaUnidade(unidade: Unidade): string {
  return `${caminhos.unidades}/${chaveDaUnidade(unidade)}`;
}
