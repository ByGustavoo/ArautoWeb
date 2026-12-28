import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { CadastrarUnidadeRequestDTO } from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { normalizarTexto } from '@/utils/normalizarTexto';
import { formatarPlaca } from '@/utils/placas';
import { formatarTelefone, telefoneValido } from '@/utils/telefone';
import { nomeCombina, placaCombina } from './buscaDePessoas';
import { unidadeCombina } from './filtroDeUnidades';

const PREFIXO_DO_BLOCO: Record<string, string> = { A: '1', B: '2', C: '3' };
const PREFIXO_DAS_CASAS = '4';

export const TAMANHO_MAXIMO_DO_BLOCO = 3;
export const TAMANHO_MAXIMO_DO_NUMERO = 4;
export const TAMANHO_MAXIMO_DO_RAMAL = 6;
export const TAMANHO_MAXIMO_DAS_VAGAS = 60;

export const FILTRO_DE_TODAS = 'TODAS';
export const FILTRO_DE_CASAS = 'CASAS';

type ComUnidade = Pick<UnidadeResponseDTO, 'unidade'>;

export function sugerirRamal(unidade: Unidade): string {
  if ('casa' in unidade) return `${PREFIXO_DAS_CASAS}${unidade.casa.padStart(3, '0')}`;
  const prefixo = PREFIXO_DO_BLOCO[unidade.bloco];
  return prefixo ? `${prefixo}${unidade.apartamento}` : '';
}

export function ordenarUnidades<T extends ComUnidade>(unidades: readonly T[]): T[] {
  const partes = ({ unidade }: T): [number, string, number] =>
    'casa' in unidade ? [1, '', Number(unidade.casa)] : [0, unidade.bloco, Number(unidade.apartamento)];
  return [...unidades].sort((a, b) => {
    const [tipoA, blocoA, numeroA] = partes(a);
    const [tipoB, blocoB, numeroB] = partes(b);
    return tipoA - tipoB || blocoA.localeCompare(blocoB, 'pt-BR', { numeric: true }) || numeroA - numeroB;
  });
}

export function listarBlocos(unidades: readonly ComUnidade[]): string[] {
  const blocos = unidades.flatMap(({ unidade }) => ('bloco' in unidade ? [unidade.bloco] : []));
  return [...new Set(blocos)].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
}

export function filtroDaUnidade(unidade: Unidade): string {
  return 'casa' in unidade ? FILTRO_DE_CASAS : unidade.bloco;
}

export function resumirUnidades(unidades: readonly ComUnidade[]): string {
  if (unidades.length === 0) return 'Nenhuma unidade cadastrada';
  const blocos = listarBlocos(unidades).length;
  const casas = unidades.filter(({ unidade }) => 'casa' in unidade).length;
  const partes = [
    ...(blocos ? [`${blocos} ${blocos === 1 ? 'bloco' : 'blocos'}`] : []),
    ...(casas ? [`${casas} ${casas === 1 ? 'casa' : 'casas'}`] : []),
  ];
  return `${unidades.length} ${unidades.length === 1 ? 'unidade' : 'unidades'} em ${partes.join(' e ')}`;
}

export function descreverMoradores(total: number): string {
  if (total <= 1) return 'Mora só';
  return total === 2 ? 'e mais 1 morador' : `e mais ${total - 1} moradores`;
}

export interface UnidadeEncontrada<T> {
  unidade: T;
  titularCombina: boolean;
  morador: string | null;
  outrosMoradores: number;
  veiculo: string | null;
}

export function filtrarUnidades<T extends UnidadeResponseDTO>(
  unidades: readonly T[],
  filtro: string,
  busca = '',
): UnidadeEncontrada<T>[] {
  const texto = busca.trim();
  return unidades.flatMap((unidade) => {
    if (filtro !== FILTRO_DE_TODAS && filtroDaUnidade(unidade.unidade) !== filtro) return [];
    const encontrada = { unidade, titularCombina: false, morador: null, outrosMoradores: 0, veiculo: null };
    if (!texto) return [encontrada];

    const moradores = unidade.moradores.filter(({ nome }) => nomeCombina(nome, texto));
    const titularCombina = moradores.some(({ titular }) => titular);
    const veiculo = unidade.veiculos.find(({ placa }) => placaCombina(placa, texto));
    const daUnidade = /[a-z0-9]/.test(normalizarTexto(texto)) && unidadeCombina(unidade.unidade, texto);
    if (moradores.length === 0 && !veiculo && !daUnidade) return [];
    return [
      {
        unidade,
        titularCombina,
        morador: titularCombina ? null : (moradores[0]?.nome ?? null),
        outrosMoradores: titularCombina ? 0 : Math.max(0, moradores.length - 1),
        veiculo: veiculo ? `${formatarPlaca(veiculo.placa)}, ${veiculo.modelo}` : null,
      },
    ];
  });
}

export interface TrechoDoNome {
  texto: string;
  destacado: boolean;
}

export function destacarNome(nome: string, busca: string): TrechoDoNome[] {
  const procuradas = normalizarTexto(busca).split(/\s+/).filter(Boolean);
  return nome.split(/(\s+)/).flatMap((palavra) => {
    const encontrada = procuradas
      .filter((procurada) => normalizarTexto(palavra).startsWith(procurada))
      .sort((a, b) => b.length - a.length)[0];
    if (!encontrada) return [{ texto: palavra, destacado: false }];
    return [
      { texto: palavra.slice(0, encontrada.length), destacado: true },
      { texto: palavra.slice(encontrada.length), destacado: false },
    ].filter(({ texto }) => texto !== '');
  });
}

export interface FormularioDeUnidade {
  tipo: 'APARTAMENTO' | 'CASA';
  bloco: string;
  numero: string;
  ramal: string | null;
  vagas: string;
  titular: string;
  telefone: string;
}

export const UNIDADE_VAZIA: FormularioDeUnidade = {
  tipo: 'APARTAMENTO',
  bloco: '',
  numero: '',
  ramal: null,
  vagas: '',
  titular: '',
  telefone: '',
};

export type ErrosDaUnidade = Partial<Record<'bloco' | 'numero' | 'ramal' | 'titular' | 'telefone', string>>;

export function montarUnidade({ tipo, bloco, numero }: FormularioDeUnidade): Unidade | null {
  const algarismos = numero.replace(/^0+/, '');
  if (!/^\d+$/.test(algarismos)) return null;
  if (tipo === 'CASA') return { casa: algarismos.padStart(2, '0') };
  return bloco.trim() ? { bloco: bloco.trim().toUpperCase(), apartamento: algarismos } : null;
}

export function ramalDoFormulario(formulario: FormularioDeUnidade): string {
  const unidade = montarUnidade(formulario);
  return formulario.ramal ?? (unidade ? sugerirRamal(unidade) : '');
}

export function acharRepetida<T extends UnidadeResponseDTO>(
  formulario: FormularioDeUnidade,
  unidades: readonly T[],
): T | null {
  const unidade = montarUnidade(formulario);
  if (!unidade) return null;
  return unidades.find((existente) => chaveDaUnidade(existente.unidade) === chaveDaUnidade(unidade)) ?? null;
}

export function validarUnidade(
  formulario: FormularioDeUnidade,
  unidades: readonly UnidadeResponseDTO[],
): ErrosDaUnidade {
  const { tipo, bloco, titular, telefone } = formulario;
  const erros: ErrosDaUnidade = {};
  if (tipo === 'APARTAMENTO' && !bloco.trim()) erros.bloco = 'Escolha o bloco.';

  const repetida = acharRepetida(formulario, unidades);
  if (!/[1-9]/.test(formulario.numero)) {
    erros.numero = tipo === 'CASA' ? 'Digite o número da casa.' : 'Digite o número do apartamento.';
  } else if (repetida) {
    const motivo = repetida.moradores.length > 0 ? 'ver quem mora lá' : 'cadastrar o titular';
    erros.numero = `${formatarUnidade(repetida.unidade)} já existe. Abra o cartão para ${motivo}.`;
  }

  const ramal = ramalDoFormulario(formulario);
  const donaDoRamal = unidades.find((existente) => existente.ramal === ramal);
  if (!ramal && montarUnidade(formulario)) erros.ramal = 'Digite o ramal do interfone.';
  else if (donaDoRamal && !repetida) erros.ramal = `O ramal ${ramal} já é da ${formatarUnidade(donaDoRamal.unidade)}.`;

  if (titular.trim() && titular.trim().split(/\s+/).length < 2) erros.titular = 'Digite o nome completo.';
  if (!titular.trim() && telefone) erros.titular = 'Digite o nome do titular.';
  if (telefone && !telefoneValido(telefone)) erros.telefone = 'Confira o DDD e o número.';
  return erros;
}

export function separarVagas(texto: string): string[] {
  const vagas = texto
    .split(/[,;]|\s+e\s+|(?<=\d)\s+(?=\d)/)
    .map((vaga) => vaga.trim())
    .filter(Boolean);
  return [...new Set(vagas)];
}

export function prepararUnidade(
  formulario: FormularioDeUnidade,
  unidades: readonly UnidadeResponseDTO[],
): CadastrarUnidadeRequestDTO | null {
  const unidade = montarUnidade(formulario);
  if (!unidade || Object.keys(validarUnidade(formulario, unidades)).length > 0) return null;
  const { titular, telefone, vagas } = formulario;
  return {
    unidade,
    ramal: ramalDoFormulario(formulario),
    vagas: separarVagas(vagas),
    titular: titular.trim()
      ? { nome: capitalizarNome(titular), telefone: telefone ? formatarTelefone(telefone) : null }
      : null,
  };
}
