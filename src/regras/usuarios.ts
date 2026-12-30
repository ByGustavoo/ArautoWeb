import type { TurnoResponseDTO } from '@/types/dto/portaria';
import type {
  GuardarUsuarioRequestDTO,
  PerfilUsuario,
  UsuarioDoSistemaResponseDTO,
  UsuarioResponseDTO,
} from '@/types/dto/usuario';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { diasEntre, escreverDia, formatarData, formatarHora, formatarHoraCurta } from '@/utils/datas';
import { mesmoNome } from '@/utils/mesmaPessoa';
import { primeiroNome } from './passagemDeTurno';

export const TURNOS_PRONTOS = ['06h às 18h', '18h às 06h'] as const;

export type OpcaoDeTurno = 'SEM_HORARIO' | 'OUTRO' | (typeof TURNOS_PRONTOS)[number];

export interface FormularioDeUsuario {
  nome: string;
  perfil: PerfilUsuario;
  turno: OpcaoDeTurno;
  inicio: string;
  fim: string;
}

export type CampoDoUsuario = 'nome' | 'inicio' | 'fim';
export type ErrosDoUsuario = Partial<Record<CampoDoUsuario, string>>;

export const CAMPOS_DO_USUARIO: CampoDoUsuario[] = ['nome', 'inicio', 'fim'];

export const USUARIO_VAZIO: FormularioDeUsuario = {
  nome: '',
  perfil: 'PORTEIRO',
  turno: 'SEM_HORARIO',
  inicio: '',
  fim: '',
};

export function ehSindico({ perfil }: Pick<UsuarioResponseDTO, 'perfil'>): boolean {
  return perfil === 'SINDICO';
}

export function ordenarUsuarios<T extends Pick<UsuarioDoSistemaResponseDTO, 'ativo' | 'perfil'>>(
  usuarios: readonly T[],
): T[] {
  return [...usuarios].sort(
    (a, b) => Number(b.ativo) - Number(a.ativo) || Number(ehSindico(b)) - Number(ehSindico(a)),
  );
}

export function contarUsuarios(usuarios: readonly { ativo: boolean }[]): string {
  const ativos = usuarios.filter(({ ativo }) => ativo).length;
  const desativados = usuarios.length - ativos;
  const deAtivos = `${ativos} ${ativos === 1 ? 'ativo' : 'ativos'}`;
  if (desativados === 0) return deAtivos;
  return `${deAtivos} e ${desativados} ${desativados === 1 ? 'desativado' : 'desativados'}`;
}

export function descreverAcesso(ultimoAcesso: string | null, agora: string): string {
  if (!ultimoAcesso) return 'ainda não entrou';
  if (ultimoAcesso === agora) return 'agora';
  const dia = ['hoje', 'ontem'][diasEntre(ultimoAcesso, agora)];
  return dia ? `${dia}, ${formatarHora(ultimoAcesso)}` : formatarData(ultimoAcesso);
}

export function descreverOrigem(
  { cadastro, desativacao }: Pick<UsuarioDoSistemaResponseDTO, 'cadastro' | 'desativacao'>,
  agora: string,
): string {
  const { por, em } = desativacao ?? cadastro;
  return `${desativacao ? 'Acesso desativado' : 'Cadastro feito'}${por ? ` por ${por}` : ''} ${escreverDia(em, agora)}`;
}

export function mascararHora(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}:${digitos.slice(2)}` : digitos;
}

export function completarHora(texto: string): string {
  if (/^\d{1,2}$/.test(texto)) return `${texto.padStart(2, '0')}:00`;
  return texto;
}

const horaValida = (hora: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
const encurtar = (hora: string) => formatarHoraCurta(`0000-00-00T${completarHora(hora)}`);

export function lerTurno(turno: string | null): Pick<FormularioDeUsuario, 'turno' | 'inicio' | 'fim'> {
  const pronto = TURNOS_PRONTOS.find((opcao) => opcao === turno);
  if (pronto || !turno) return { turno: pronto ?? 'SEM_HORARIO', inicio: '', fim: '' };
  const [inicio = '', fim = ''] = turno.split(' às ').map((hora) => {
    const [horas = '', minutos = ''] = hora.split('h');
    return `${horas}:${minutos || '00'}`;
  });
  return { turno: 'OUTRO', inicio, fim };
}

export function lerUsuario({ nome, perfil, turno }: UsuarioResponseDTO): FormularioDeUsuario {
  return { nome, perfil, ...lerTurno(turno) };
}

export interface UsuarioConhecido extends Pick<UsuarioDoSistemaResponseDTO, 'id' | 'nome'> {
  nomesAnteriores?: string[];
}

const LETRAS_DE_UM_NOME = /^[\p{L}\p{M}\s.'’-]+$/u;
const temLetra = (palavra: string) => /\p{L}/u.test(palavra);

export function validarNomeDaPessoa(nome: string): string | null {
  if (!nome.trim()) return 'Informe o nome completo.';
  if (!LETRAS_DE_UM_NOME.test(nome)) return 'Use só letras no nome.';
  if (nome.split(/\s+/).filter(temLetra).length < 2) return 'Informe também o sobrenome.';
  return null;
}

export function validarUsuario(
  { nome, perfil, turno, inicio, fim }: FormularioDeUsuario,
  usuarios: readonly UsuarioConhecido[],
  idAtual: string | null,
): ErrosDoUsuario {
  const erros: ErrosDoUsuario = {};
  const outros = usuarios.filter(({ id }) => id !== idAtual);
  const comEsteNome = outros.some((outro) =>
    [outro.nome, ...(outro.nomesAnteriores ?? [])].some((usado) => mesmoNome(usado.trim(), nome.trim())),
  );
  const erroNoNome = validarNomeDaPessoa(nome);
  if (erroNoNome) erros.nome = erroNoNome;
  else if (comEsteNome) erros.nome = 'Já existe alguém com este nome.';

  if (perfil === 'PORTEIRO' && turno === 'OUTRO') {
    const [comeco, termino] = [completarHora(inicio), completarHora(fim)];
    if (!horaValida(comeco)) erros.inicio = 'Use o formato 07:00.';
    if (!horaValida(termino)) erros.fim = 'Use o formato 15:00.';
    else if (comeco === termino) erros.fim = 'Use uma hora diferente do início.';
  }
  return erros;
}

export function prepararUsuario({
  nome,
  perfil,
  turno,
  inicio,
  fim,
}: FormularioDeUsuario): GuardarUsuarioRequestDTO {
  const horario = turno === 'OUTRO' ? `${encurtar(inicio)} às ${encurtar(fim)}` : turno;
  return {
    nome: capitalizarNome(nome),
    perfil,
    turno: perfil === 'SINDICO' || turno === 'SEM_HORARIO' ? null : horario,
  };
}

export function mudouUsuario(formulario: FormularioDeUsuario, atual: UsuarioResponseDTO): boolean {
  const { nome, perfil, turno } = prepararUsuario(formulario);
  return nome !== atual.nome || perfil !== atual.perfil || turno !== atual.turno;
}

export function cargoDo(perfil: PerfilUsuario, cargoAtual?: string): string {
  const [masculino, feminino] = perfil === 'SINDICO' ? ['Síndico', 'Síndica'] : ['Porteiro', 'Porteira'];
  return (cargoAtual?.endsWith('a') ? feminino : masculino) as string;
}

export function descreverSaidaDaPortaria(
  { id, nome }: Pick<UsuarioResponseDTO, 'id' | 'nome'>,
  turno: TurnoResponseDTO | null,
): string | null {
  return turno?.idPorteiro === id ? `${primeiroNome(nome)} está na portaria agora. Combine quem fica no lugar.` : null;
}
