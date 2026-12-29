import type { TurnoResponseDTO } from '@/types/dto/portaria';
import type {
  GuardarUsuarioRequestDTO,
  PerfilUsuario,
  UsuarioDoSistemaResponseDTO,
  UsuarioResponseDTO,
} from '@/types/dto/usuario';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { diasEntre, formatarData, formatarHora, formatarHoraCurta, formatarMomento } from '@/utils/datas';
import { mesmoNome } from '@/utils/mesmaPessoa';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { primeiroNome } from './passagemDeTurno';

export const TURNOS_PRONTOS = ['06h às 18h', '18h às 06h'] as const;
export const TAMANHO_MAXIMO_DO_USUARIO = 40;
export const TAMANHO_MINIMO_DA_SENHA = 8;
export const TAMANHO_MAXIMO_DA_SENHA = 72;

export type OpcaoDeTurno = 'SEM_HORARIO' | 'OUTRO' | (typeof TURNOS_PRONTOS)[number];

export interface FormularioDeUsuario {
  nome: string;
  usuario: string;
  perfil: PerfilUsuario;
  turno: OpcaoDeTurno;
  inicio: string;
  fim: string;
}

export type CampoDoUsuario = 'nome' | 'usuario' | 'inicio' | 'fim';
export type ErrosDoUsuario = Partial<Record<CampoDoUsuario, string>>;

export const CAMPOS_DO_USUARIO: CampoDoUsuario[] = ['nome', 'usuario', 'inicio', 'fim'];

export const USUARIO_VAZIO: FormularioDeUsuario = {
  nome: '',
  usuario: '',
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
  const quando = diasEntre(em, agora) === 0 ? formatarMomento(em, agora) : `em ${formatarData(em)}`;
  return `${desativacao ? 'Acesso desativado' : 'Cadastro feito'}${por ? ` por ${por}` : ''} ${quando}`;
}

export function sugerirUsuario(nome: string): string {
  const partes = normalizarTexto(nome)
    .split(/\s+/)
    .map((parte) => parte.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  const ultima = partes.length > 1 ? partes[partes.length - 1] : null;
  return [partes[0], ultima].filter(Boolean).join('.').slice(0, TAMANHO_MAXIMO_DO_USUARIO);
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

export function lerUsuario({ nome, usuario, perfil, turno }: UsuarioResponseDTO): FormularioDeUsuario {
  return { nome, usuario, perfil, ...lerTurno(turno) };
}

export interface UsuarioConhecido extends Pick<UsuarioDoSistemaResponseDTO, 'id' | 'nome' | 'usuario'> {
  nomesAnteriores?: string[];
}

export function validarUsuario(
  { nome, usuario, perfil, turno, inicio, fim }: FormularioDeUsuario,
  usuarios: readonly UsuarioConhecido[],
  idAtual: number | null,
): ErrosDoUsuario {
  const erros: ErrosDoUsuario = {};
  const outros = usuarios.filter(({ id }) => id !== idAtual);
  const comEsteNome = outros.some((outro) =>
    [outro.nome, ...(outro.nomesAnteriores ?? [])].some((usado) => mesmoNome(usado.trim(), nome.trim())),
  );
  if (!nome.trim()) erros.nome = 'Informe o nome completo.';
  else if (nome.trim().split(/\s+/).length < 2) erros.nome = 'Informe também o sobrenome.';
  else if (comEsteNome) erros.nome = 'Já existe alguém com este nome.';

  const digitado = usuario.trim().toLowerCase();
  const dono = outros.find((outro) => outro.usuario === digitado);
  if (!digitado) erros.usuario = 'Informe o usuário.';
  else if (!/^[a-z0-9]+([._-][a-z0-9]+)*$/.test(digitado)) erros.usuario = 'Use letras sem acento, números e ponto.';
  else if (digitado.length < 3) erros.usuario = 'Use pelo menos 3 letras.';
  else if (digitado.length > TAMANHO_MAXIMO_DO_USUARIO) erros.usuario = `Use até ${TAMANHO_MAXIMO_DO_USUARIO} letras.`;
  else if (dono) erros.usuario = `Já é de ${dono.nome}`;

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
  usuario,
  perfil,
  turno,
  inicio,
  fim,
}: FormularioDeUsuario): GuardarUsuarioRequestDTO {
  const horario = turno === 'OUTRO' ? `${encurtar(inicio)} às ${encurtar(fim)}` : turno;
  return {
    nome: capitalizarNome(nome),
    usuario: usuario.trim().toLowerCase(),
    perfil,
    turno: perfil === 'SINDICO' || turno === 'SEM_HORARIO' ? null : horario,
  };
}

export function mudouUsuario(formulario: FormularioDeUsuario, atual: UsuarioResponseDTO): boolean {
  const { nome, usuario, perfil, turno } = prepararUsuario(formulario);
  return nome !== atual.nome || usuario !== atual.usuario || perfil !== atual.perfil || turno !== atual.turno;
}

export function cargoDo(perfil: PerfilUsuario, cargoAtual?: string): string {
  const [masculino, feminino] = perfil === 'SINDICO' ? ['Síndico', 'Síndica'] : ['Porteiro', 'Porteira'];
  return (cargoAtual?.endsWith('a') ? feminino : masculino) as string;
}

export function descreverSaidaDoTurno(
  { id, nome }: Pick<UsuarioResponseDTO, 'id' | 'nome'>,
  { idPorteiro, fim, proximoPorteiro }: TurnoResponseDTO,
  verbo: 'desativar' | 'salvar',
): string | null {
  const hora = formatarHoraCurta(fim);
  if (idPorteiro === id) {
    const depois = proximoPorteiro ? `Ao ${verbo}, ${proximoPorteiro} assume agora.` : 'Combine quem fica no lugar.';
    return `${primeiroNome(nome)} está no turno até as ${hora}. ${depois}`;
  }
  return proximoPorteiro === nome
    ? `${primeiroNome(nome)} assume o turno hoje, às ${hora}. Combine quem fica no lugar.`
    : null;
}

const PALAVRAS_DA_SENHA = [
  'portao', 'jardim', 'janela', 'varanda', 'escada', 'quintal', 'piscina', 'garagem',
  'telhado', 'chave', 'praca', 'muro', 'parque', 'ponte', 'lago', 'vento',
];

export function gerarSenha(sortear: (limite: number) => number): string {
  const palavra = PALAVRAS_DA_SENHA[sortear(PALAVRAS_DA_SENHA.length)] ?? 'portao';
  return `${palavra}-${String(sortear(10_000)).padStart(4, '0')}`;
}

export interface FormularioDeSenha {
  novaSenha: string;
  repetida: string;
}

export type ErrosDaSenha = Partial<Record<keyof FormularioDeSenha, string>>;

export function validarNovaSenha({ novaSenha, repetida }: FormularioDeSenha, senhaProvisoria: string): ErrosDaSenha {
  if (novaSenha.trim().length < TAMANHO_MINIMO_DA_SENHA) {
    return { novaSenha: `Use pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres.` };
  }
  if (novaSenha.length > TAMANHO_MAXIMO_DA_SENHA) return { novaSenha: `Use até ${TAMANHO_MAXIMO_DA_SENHA} caracteres.` };
  if (novaSenha === senhaProvisoria) return { novaSenha: 'Use uma diferente da provisória.' };
  return repetida === novaSenha ? {} : { repetida: 'As senhas não são iguais.' };
}
