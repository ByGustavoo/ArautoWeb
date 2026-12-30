import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, TipoPessoa } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { diasEntre, formatarData, formatarDiaMes, formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { NINGUEM_ESCOLHIDO } from './escolhaDePessoa';
import type { EscolhaDePessoa } from './escolhaDePessoa';
import type { CadastroRapido } from './validacaoEntrada';

export interface FormularioDeEntrada extends CadastroRapido {
  empresa: string;
}

export interface EstadoDaEntrada {
  formulario: FormularioDeEntrada;
  pessoa: PessoaConsultadaResponseDTO | null;
  escolha: EscolhaDePessoa;
}

export const ENTRADA_VAZIA: EstadoDaEntrada = {
  formulario: { nome: '', placa: '', documento: '', empresa: '', unidade: null },
  pessoa: null,
  escolha: NINGUEM_ESCOLHIDO,
};

const PELA_EMPRESA: Record<string, string> = {
  iFood: 'pelo iFood',
  Rappi: 'pela Rappi',
  'Mercado Livre': 'pelo Mercado Livre',
  Amazon: 'pela Amazon',
  Correios: 'pelos Correios',
};

function mesmaUnidade(a: Unidade | null, b: Unidade | null): boolean {
  if (!a || !b) return a === b;
  return chaveDaUnidade(a) === chaveDaUnidade(b);
}

function visitasLiberadas({ visitas }: PessoaConsultadaResponseDTO) {
  return visitas.filter(({ negada }) => !negada);
}

function sugerirDados(pessoa: PessoaConsultadaResponseDTO | null): Omit<FormularioDeEntrada, 'nome'> {
  if (!pessoa) return { placa: '', documento: '', empresa: '', unidade: null };
  return {
    placa: pessoa.placa ?? '',
    documento: pessoa.documento ?? '',
    empresa: pessoa.empresa ?? '',
    unidade: pessoa.autorizacao?.unidade ?? visitasLiberadas(pessoa)[0]?.unidade ?? pessoa.destino?.unidade ?? null,
  };
}

function quemJaLiberou({ autorizacao, destino }: PessoaConsultadaResponseDTO): EscolhaDePessoa {
  if (!autorizacao) return NINGUEM_ESCOLHIDO;
  const { quemPediu } = autorizacao;
  return destino?.moradores.some(({ nome }) => nome === quemPediu)
    ? { ...NINGUEM_ESCOLHIDO, escolhido: quemPediu }
    : { ...NINGUEM_ESCOLHIDO, outraPessoa: true, nomeDaOutra: quemPediu };
}

export function autorizacaoEmUso({ pessoa, formulario }: EstadoDaEntrada): AutorizacaoResponseDTO | null {
  const autorizacao = pessoa?.autorizacao ?? null;
  return autorizacao && mesmaUnidade(autorizacao.unidade, formulario.unidade) ? autorizacao : null;
}

export function preencherComPessoa(
  estado: EstadoDaEntrada,
  pessoa: PessoaConsultadaResponseDTO | null,
): EstadoDaEntrada {
  if (estado.pessoa?.id === pessoa?.id) return estado;

  const { formulario } = estado;
  const antes = sugerirDados(estado.pessoa);
  const agora = sugerirDados(pessoa);
  const trocarTexto = (campo: 'placa' | 'documento' | 'empresa') =>
    formulario[campo] === '' || formulario[campo] === antes[campo] ? agora[campo] : formulario[campo];

  const novo: EstadoDaEntrada = {
    ...estado,
    pessoa,
    formulario: {
      nome: formulario.nome,
      placa: trocarTexto('placa'),
      documento: trocarTexto('documento'),
      empresa: trocarTexto('empresa'),
      unidade:
        formulario.unidade === null || mesmaUnidade(formulario.unidade, antes.unidade)
          ? agora.unidade
          : formulario.unidade,
    },
  };
  if (pessoa && autorizacaoEmUso(novo)) return { ...novo, escolha: quemJaLiberou(pessoa) };
  const continua = mesmaUnidade(formulario.unidade, novo.formulario.unidade) && !autorizacaoEmUso(estado);
  return { ...novo, escolha: continua ? estado.escolha : NINGUEM_ESCOLHIDO };
}

export function escolherUnidade(estado: EstadoDaEntrada, unidade: Unidade): EstadoDaEntrada {
  if (mesmaUnidade(estado.formulario.unidade, unidade)) return estado;
  const novo = { ...estado, formulario: { ...estado.formulario, unidade } };
  return { ...novo, escolha: novo.pessoa && autorizacaoEmUso(novo) ? quemJaLiberou(novo.pessoa) : NINGUEM_ESCOLHIDO };
}

export type PassoDaEntrada = 0 | 1 | 2;

export function passoDepoisDeQuemE(estado: EstadoDaEntrada, unidadeConfirmada: string | null): PassoDaEntrada {
  const { unidade } = estado.formulario;
  if (!unidade) return 1;
  return autorizacaoEmUso(estado) || chaveDaUnidade(unidade) === unidadeConfirmada ? 2 : 1;
}

export function dicaDaUnidade({ pessoa, formulario }: EstadoDaEntrada): string | null {
  const { unidade } = formulario;
  if (pessoa?.autorizacao) {
    return `Tem autorização para a ${formatarUnidade(pessoa.autorizacao.unidade)}. Toque nela ou escolha outra`;
  }
  if (!unidade) return null;
  const foiAUltima = pessoa !== null && mesmaUnidade(visitasLiberadas(pessoa)[0]?.unidade ?? null, unidade);
  return foiAUltima
    ? `Da última vez foi para a ${formatarUnidade(unidade)}. Toque nela ou escolha outra`
    : `Toque na ${formatarUnidade(unidade)} para confirmar ou escolha outra`;
}

export function oQueDizerNoInterfone(tipo: TipoPessoa, empresa: string): string {
  if (tipo === 'VISITANTE') return 'está no portão. Pode entrar?';
  const nome = empresa.trim();
  return nome
    ? `veio entregar ${PELA_EMPRESA[nome] ?? `por ${nome}`}. Pode entrar?`
    : 'veio fazer uma entrega. Pode entrar?';
}

function escreverQuando(dataHora: string, agora: string): string {
  if (diasEntre(dataHora, agora) === 0) return `hoje às ${formatarHora(dataHora)}`;
  const mesmoAno = dataHora.slice(0, 4) === agora.slice(0, 4);
  return `em ${mesmoAno ? formatarDiaMes(dataHora) : formatarData(dataHora)}`;
}

export function resumirHistorico(pessoa: PessoaConsultadaResponseDTO, agora: string): string | null {
  const liberadas = visitasLiberadas(pessoa);
  const [ultima] = liberadas;
  if (!ultima) return null;

  const empresa = pessoa.empresa ? ` ${PELA_EMPRESA[pessoa.empresa] ?? `por ${pessoa.empresa}`}` : '';
  const quando = escreverQuando(ultima.dataHora, agora);
  const onde = ultima.unidade ? `, para a ${formatarUnidade(ultima.unidade).replaceAll(' ', '\u00a0')}` : '';
  if (liberadas.length === 1) return `Veio 1 vez${empresa}, ${quando}${onde}.`;
  return `Veio ${liberadas.length} vezes${empresa}. A última foi ${quando}${onde}.`;
}
