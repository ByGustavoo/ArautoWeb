import type {
  BloqueioResponseDTO,
  MoradorResponseDTO,
  UnidadeResponseDTO,
  VeiculoResponseDTO,
} from '@/types/dto/consulta';
import type {
  EditarUnidadeRequestDTO,
  GuardarMoradorRequestDTO,
  GuardarVeiculoRequestDTO,
} from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { formatarPlaca, placaValida } from '@/utils/placas';
import { formatarTelefone, telefoneValido } from '@/utils/telefone';

export const TAMANHO_MAXIMO_DO_MODELO = 40;
export const TAMANHO_MAXIMO_DO_RAMAL = 6;
export const TAMANHO_MAXIMO_DAS_VAGAS = 60;
export const CORES = ['Branco', 'Prata', 'Preto', 'Cinza', 'Vermelho', 'Azul'];

export function descreverVeiculo({ modelo, cor }: Pick<VeiculoResponseDTO, 'modelo' | 'cor'>): string {
  return `${modelo} ${cor}`.trim();
}

const juntar = (partes: string[]) => new Intl.ListFormat('pt-BR').format(partes);

const ehNumero = (texto: string) => /^\d+$/.test(texto);

export function descreverVagas(vagas: string[]): string {
  if (!vagas.every(ehNumero)) return juntar(vagas);
  return vagas.length > 0 ? `${vagas.length === 1 ? 'Vaga' : 'Vagas'} ${juntar(vagas)}` : '';
}

export function separarVagas(texto: string): string[] {
  const vagas = texto
    .split(/[,;]|\s+e\s+|(?<=\d)\s+(?=\d)/)
    .map((vaga) => vaga.trim())
    .filter(Boolean);
  return [...new Set(vagas)];
}

export function avisarVagasRepetidas(
  vagas: string[],
  unidades: readonly UnidadeResponseDTO[],
  atual: Unidade | null = null,
): string | null {
  const chave = atual && chaveDaUnidade(atual);
  const avisos = vagas.filter(ehNumero).flatMap((vaga) => {
    const dona = unidades.find((unidade) => chaveDaUnidade(unidade.unidade) !== chave && unidade.vagas.includes(vaga));
    return dona ? [`A vaga ${vaga} também é da ${formatarUnidade(dona.unidade)}.`] : [];
  });
  return avisos.length > 0 ? avisos.join(' ') : null;
}

function titularPrimeiro(moradores: MoradorResponseDTO[]): MoradorResponseDTO[] {
  return [...moradores].sort((a, b) => Number(b.titular) - Number(a.titular));
}

export function guardarMorador(
  moradores: readonly MoradorResponseDTO[],
  { nomeAtual, nome, telefone, titular }: GuardarMoradorRequestDTO,
): MoradorResponseDTO[] {
  const outros = moradores.filter((morador) => morador.nome !== nomeAtual);
  const assume = titular || !outros.some((morador) => morador.titular);
  const guardado = { nome, telefone, titular: assume };
  const liberar = (morador: MoradorResponseDTO) => (assume ? { ...morador, titular: false } : morador);
  return titularPrimeiro(
    nomeAtual === null
      ? [...moradores.map(liberar), guardado]
      : moradores.map((morador) => (morador.nome === nomeAtual ? guardado : liberar(morador))),
  );
}

export function descreverGravacao(
  moradores: readonly MoradorResponseDTO[],
  { nomeAtual, nome, telefone, titular }: GuardarMoradorRequestDTO,
): string {
  if (nomeAtual === null) return 'Adicionou o cadastro de';
  const atual = moradores.find((morador) => morador.nome === nomeAtual);
  const soOTelefone = atual?.nome === nome && atual.titular === titular && atual.telefone !== telefone;
  return soOTelefone ? 'Mudou o telefone de' : 'Editou o cadastro de';
}

export function precisaDeNovoTitular(moradores: readonly MoradorResponseDTO[], nome: string): boolean {
  return moradores.length > 1 && moradores.some((morador) => morador.nome === nome && morador.titular);
}

export function removerMorador(
  moradores: readonly MoradorResponseDTO[],
  nome: string,
  novoTitular: string | null,
): MoradorResponseDTO[] {
  const restantes = moradores.filter((morador) => morador.nome !== nome);
  if (!precisaDeNovoTitular(moradores, nome)) return restantes;
  return titularPrimeiro(restantes.map((morador) => ({ ...morador, titular: morador.nome === novoTitular })));
}

export interface FormularioDeMorador {
  nome: string;
  telefone: string;
  titular: boolean;
}

export type ErrosDoMorador = Partial<Record<'nome' | 'telefone', string>>;

export function validarMorador(
  { nome, telefone }: FormularioDeMorador,
  moradores: readonly MoradorResponseDTO[],
  nomeAtual: string | null,
): ErrosDoMorador {
  const erros: ErrosDoMorador = {};
  const outros = moradores.filter((morador) => morador.nome !== nomeAtual);
  if (nome.trim().split(/\s+/).length < 2) erros.nome = 'Digite o nome completo.';
  else if (outros.some((morador) => mesmoNome(morador.nome, capitalizarNome(nome)))) erros.nome = 'Já mora aqui.';
  if (telefone.trim() && !telefoneValido(telefone)) erros.telefone = 'Confira o DDD e o número.';
  return erros;
}

export function prepararMorador(
  { nome, telefone, titular }: FormularioDeMorador,
  nomeAtual: string | null,
): GuardarMoradorRequestDTO {
  return {
    nomeAtual,
    nome: capitalizarNome(nome),
    telefone: telefone.trim() ? formatarTelefone(telefone) : null,
    titular,
  };
}

export interface FormularioDeVeiculo {
  placa: string;
  modelo: string;
  cor: string;
}

export type ErrosDoVeiculo = Partial<Record<keyof FormularioDeVeiculo, string>>;

function erroDaPlaca(
  placa: string,
  placaAtual: string | null,
  atual: Unidade,
  unidades: readonly UnidadeResponseDTO[],
  bloqueios: readonly BloqueioResponseDTO[],
): string | null {
  if (!placa.trim()) return 'Digite a placa.';
  if (!placaValida(placa)) return 'Use ABC-1234 ou ABC1D23.';
  if (mesmaPlaca(placa, placaAtual)) return null;
  if (bloqueios.some((bloqueio) => mesmaPlaca(bloqueio.placa, placa))) return 'Está bloqueada.';
  const dona = unidades.find(({ veiculos }) => veiculos.some((veiculo) => mesmaPlaca(veiculo.placa, placa)));
  if (!dona) return null;
  const mesma = chaveDaUnidade(dona.unidade) === chaveDaUnidade(atual);
  return mesma ? 'Já está nesta unidade.' : `Já é da ${formatarUnidade(dona.unidade)}.`;
}

export function validarVeiculo(
  { placa, modelo, cor }: FormularioDeVeiculo,
  placaAtual: string | null,
  atual: Unidade,
  unidades: readonly UnidadeResponseDTO[],
  bloqueios: readonly BloqueioResponseDTO[],
): ErrosDoVeiculo {
  const problema = erroDaPlaca(placa, placaAtual, atual, unidades, bloqueios);
  return {
    ...(problema ? { placa: problema } : {}),
    ...(modelo.trim() ? {} : { modelo: 'Digite o modelo.' }),
    ...(cor.trim() ? {} : { cor: 'Escolha a cor.' }),
  };
}

export function prepararVeiculo(
  { placa, modelo, cor }: FormularioDeVeiculo,
  placaAtual: string | null,
): GuardarVeiculoRequestDTO {
  return {
    placaAtual,
    placa: formatarPlaca(placa),
    modelo: modelo.trim().replace(/\s+/g, ' '),
    cor: cor.trim().toLowerCase(),
  };
}

export function preencherVeiculo({ placa, modelo, cor }: VeiculoResponseDTO): FormularioDeVeiculo {
  return { placa: formatarPlaca(placa), modelo, cor: cor.charAt(0).toUpperCase() + cor.slice(1) };
}

export function validarRamal(
  ramal: string,
  atual: Unidade,
  unidades: readonly UnidadeResponseDTO[],
): string | null {
  if (!ramal) return 'Digite o ramal.';
  const dona = unidades.find((unidade) => unidade.ramal === ramal);
  if (!dona || chaveDaUnidade(dona.unidade) === chaveDaUnidade(atual)) return null;
  return `Já é da ${formatarUnidade(dona.unidade)}.`;
}

export function prepararUnidadeEditada(ramal: string, vagas: string): EditarUnidadeRequestDTO {
  return { ramal, vagas: separarVagas(vagas) };
}
