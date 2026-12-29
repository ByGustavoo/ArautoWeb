import type { LucideIcon } from 'lucide-react';
import {
  Building,
  Building2,
  ChartColumn,
  DoorOpen,
  History,
  LayoutDashboard,
  LogIn,
  NotebookPen,
  Package,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { matchPath } from 'react-router-dom';
import type { TelaConhecida } from '@/regras/sugestaoDeTela';
import { caminhos } from '@/routes/caminhos';
import type { ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import type { PerfilUsuario } from '@/types/dto/usuario';

export interface ItemNavegacao {
  rotulo: string;
  icone: LucideIcon;
  destino: string;
  soSindico?: boolean;
  contagem?: keyof Pick<ResumoPortariaResponseDTO, 'encomendasPendentes' | 'recadosNaoLidos' | 'pedidosDeSenha'>;
}

export interface SecaoNavegacao {
  titulo?: string;
  itens: ItemNavegacao[];
}

const SECOES: SecaoNavegacao[] = [
  {
    itens: [
      { rotulo: 'Dashboard', icone: LayoutDashboard, destino: caminhos.dashboard, soSindico: true },
      { rotulo: 'Portaria', icone: DoorOpen, destino: caminhos.portaria },
    ],
  },
  {
    titulo: 'Movimento',
    itens: [
      { rotulo: 'Entradas', icone: LogIn, destino: caminhos.entradas },
      { rotulo: 'Encomendas', icone: Package, destino: caminhos.encomendas, contagem: 'encomendasPendentes' },
      { rotulo: 'Autorizações e bloqueios', icone: ShieldCheck, destino: caminhos.autorizacoes },
      { rotulo: 'Passagem de turno', icone: NotebookPen, destino: caminhos.passagemDeTurno, contagem: 'recadosNaoLidos' },
    ],
  },
  {
    titulo: 'Condomínio',
    itens: [
      { rotulo: 'Unidades e moradores', icone: Building2, destino: caminhos.unidades },
    ],
  },
  {
    titulo: 'Gestão',
    itens: [
      { rotulo: 'Relatórios', icone: ChartColumn, destino: caminhos.relatorios, soSindico: true },
      { rotulo: 'Registro de ações', icone: History, destino: caminhos.registroDeAcoes, soSindico: true },
      { rotulo: 'Usuários do sistema', icone: Users, destino: caminhos.usuarios, soSindico: true, contagem: 'pedidosDeSenha' },
      { rotulo: 'Dados do condomínio', icone: Building, destino: caminhos.condominio, soSindico: true },
    ],
  },
];

const TELAS_FORA_DO_MENU = [
  { rotulo: 'Consulta', destino: caminhos.consulta },
  { rotulo: 'Registrar entrada', destino: caminhos.registrarEntrada },
];

const TELAS_SEM_ATALHO = [
  { rotulo: 'Unidade', destino: caminhos.unidade },
  { rotulo: 'Importar planilha', destino: caminhos.importar },
];

export function navegacaoDoPerfil(perfil: PerfilUsuario): SecaoNavegacao[] {
  return SECOES.map((secao) => ({
    ...secao,
    itens: secao.itens.filter(({ soSindico }) => perfil === 'SINDICO' || !soSindico),
  })).filter(({ itens }) => itens.length > 0);
}

export function telasDoPerfil(perfil: PerfilUsuario): TelaConhecida[] {
  return [...navegacaoDoPerfil(perfil).flatMap(({ itens }) => itens), ...TELAS_FORA_DO_MENU];
}

export function nomeDaTela(caminho: string): string {
  const telas = [...telasDoPerfil('SINDICO'), ...TELAS_SEM_ATALHO];
  return telas.find(({ destino }) => matchPath(destino, caminho))?.rotulo ?? 'pedida';
}
