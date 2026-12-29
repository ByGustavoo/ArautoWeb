import type { BloqueioResponseDTO, MoradorResponseDTO, UnidadeResponseDTO } from '@/types/dto/consulta';
import type { LinhaDaPlanilhaDTO } from '@/types/dto/importacao';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { mesmaPlaca, mesmoNome } from '@/utils/mesmaPessoa';
import { formatarPlaca, placaValida } from '@/utils/placas';
import { digitosDoTelefone, telefoneValido } from '@/utils/telefone';
import { descreverVeiculo } from './moradia';
import { ordenarUnidades } from './unidades';

export const EXTENSOES_ACEITAS = ['.xlsx', '.csv'];

export interface ProblemaDoArquivo {
  titulo: string;
  texto: string;
}

export function conferirArquivos(arquivos: readonly { name: string; size: number }[]): ProblemaDoArquivo | null {
  const [arquivo, outro] = arquivos;
  if (!arquivo) return { titulo: 'Nenhum arquivo chegou', texto: 'Envie um arquivo .xlsx ou .csv.' };
  if (outro) return { titulo: 'Envie uma planilha por vez', texto: `Chegaram ${arquivos.length} arquivos.` };
  const titulo = `Não deu para ler “${arquivo.name}”`;
  if (!EXTENSOES_ACEITAS.some((extensao) => arquivo.name.toLowerCase().endsWith(extensao))) {
    return { titulo, texto: 'Envie um arquivo .xlsx ou .csv.' };
  }
  return arquivo.size === 0 ? { titulo, texto: 'O arquivo está vazio.' } : null;
}

export type TipoDeErro = 'UNIDADE' | 'PLACA' | 'TITULARES' | 'SO_NA_PLANILHA';

export interface ErroDaLinha {
  tipo: TipoDeErro;
  motivo: string;
  dica: string;
}

export interface LinhaComparada {
  linha: LinhaDaPlanilhaDTO;
  situacao: 'NOVO' | 'ALTERADO' | 'IGUAL' | 'ERRO';
  mudancas: string[];
  erro: ErroDaLinha | null;
}

export interface Comparacao {
  linhas: LinhaComparada[];
  unidades: UnidadeResponseDTO[];
}

const mesmaUnidade = (a: Unidade, b: Unidade) => chaveDaUnidade(a) === chaveDaUnidade(b);

const acharUnidade = (unidades: readonly UnidadeResponseDTO[], unidade: Unidade) =>
  unidades.find((existente) => mesmaUnidade(existente.unidade, unidade));

function acharRamalDaNova(linhas: readonly LinhaDaPlanilhaDTO[], unidade: Unidade): string | null {
  return linhas.find((linha) => linha.ramal && mesmaUnidade(linha.unidade, unidade))?.ramal ?? null;
}

function erroDaUnidade(
  { unidade }: LinhaDaPlanilhaDTO,
  linhas: readonly LinhaDaPlanilhaDTO[],
  unidades: readonly UnidadeResponseDTO[],
): ErroDaLinha | null {
  if (acharUnidade(unidades, unidade)) return null;
  const ramal = acharRamalDaNova(linhas, unidade);
  if (!ramal) {
    return 'casa' in unidade
      ? { tipo: 'UNIDADE', motivo: `A Casa ${unidade.casa} não existe`, dica: 'Confira o número da casa.' }
      : {
          tipo: 'UNIDADE',
          motivo: `O apartamento ${unidade.apartamento} não existe no Bloco ${unidade.bloco}`,
          dica: 'Confira o número do apartamento.',
        };
  }
  const dona = unidades.find((existente) => existente.ramal === ramal);
  return dona
    ? {
        tipo: 'SO_NA_PLANILHA',
        motivo: `O ramal ${ramal} já é da ${formatarUnidade(dona.unidade)}`,
        dica: 'Corrija o ramal na planilha.',
      }
    : null;
}

function erroDaPlaca(
  { linha, unidade, veiculo }: LinhaDaPlanilhaDTO,
  linhas: readonly LinhaDaPlanilhaDTO[],
  unidades: readonly UnidadeResponseDTO[],
  bloqueios: readonly BloqueioResponseDTO[],
): ErroDaLinha | null {
  if (!veiculo) return null;
  const { placa } = veiculo;
  if (!placaValida(placa)) {
    return {
      tipo: 'PLACA',
      motivo: `A placa “${placa}” não está em um formato válido`,
      dica: 'Use ABC-1234 ou ABC1D23.',
    };
  }
  if (bloqueios.some((bloqueio) => mesmaPlaca(bloqueio.placa, placa))) {
    return { tipo: 'PLACA', motivo: `A placa ${formatarPlaca(placa)} está bloqueada`, dica: 'Confira a placa.' };
  }
  const noCadastro = unidades.find(({ veiculos }) => veiculos.some((existente) => mesmaPlaca(existente.placa, placa)));
  const antes = linhas.find((outra) => outra.linha < linha && mesmaPlaca(outra.veiculo?.placa ?? null, placa));
  const dona = noCadastro?.unidade ?? antes?.unidade;
  if (!dona || mesmaUnidade(dona, unidade)) return null;
  return {
    tipo: 'PLACA',
    motivo: `A placa ${formatarPlaca(placa)} já é da ${formatarUnidade(dona)}`,
    dica: 'Confira a placa.',
  };
}

function erroDoMorador({ nome, telefone }: LinhaDaPlanilhaDTO): ErroDaLinha | null {
  if (nome.trim().split(/\s+/).length < 2) {
    return { tipo: 'SO_NA_PLANILHA', motivo: 'O nome está incompleto', dica: 'Escreva nome e sobrenome na planilha.' };
  }
  if (telefone && !telefoneValido(telefone)) {
    return { tipo: 'SO_NA_PLANILHA', motivo: 'O telefone está errado', dica: 'Confira o DDD e o número na planilha.' };
  }
  return null;
}

function acharTitular(linhas: readonly LinhaDaPlanilhaDTO[], unidade: Unidade): LinhaDaPlanilhaDTO | undefined {
  return linhas.find((linha) => linha.titular && mesmaUnidade(linha.unidade, unidade));
}

const juntar = (vagas: readonly string[]) => new Intl.ListFormat('pt-BR').format(vagas);

function mudancaDeVagas(atuais: readonly string[], novas: readonly string[] | null): string | null {
  if (!novas || novas.length === 0 || juntar(atuais) === juntar(novas)) return null;
  const nome = atuais.length > 1 || novas.length > 1 ? 'Vagas' : 'Vaga';
  return atuais.length > 0 ? `${nome}: de ${juntar(atuais)} para ${juntar(novas)}` : `${nome}: ${juntar(novas)}`;
}

function mudancaDeTelefone(atual: string | null, novo: string | null): string | null {
  if (!novo || digitosDoTelefone(novo) === digitosDoTelefone(atual ?? '')) return null;
  const final = (telefone: string) => digitosDoTelefone(telefone).slice(-4);
  return atual ? `Telefone: final ${final(atual)} para ${final(novo)}` : `Telefone novo: final ${final(novo)}`;
}

function descreverNovo(unidadeNova: boolean, titular: boolean, titularAtual: MoradorResponseDTO | undefined): string {
  if (unidadeNova) return `Unidade nova, com ${titular ? 'titular' : 'morador'}`;
  if (!titular) return 'Morador novo';
  return titularAtual ? `Titular novo, no lugar de ${titularAtual.nome}` : 'Titular novo na unidade';
}

function definirTitular(unidade: UnidadeResponseDTO, titular: string | undefined): UnidadeResponseDTO {
  const { moradores } = unidade;
  const escolhido =
    moradores.find(({ nome }) => mesmoNome(nome, titular ?? null)) ??
    moradores.find((morador) => morador.titular) ??
    moradores[0];
  return {
    ...unidade,
    moradores: moradores
      .map((morador) => ({ ...morador, titular: morador === escolhido }))
      .sort((a, b) => Number(b.titular) - Number(a.titular)),
  };
}

export function compararPlanilha(
  linhas: readonly LinhaDaPlanilhaDTO[],
  unidades: readonly UnidadeResponseDTO[],
  bloqueios: readonly BloqueioResponseDTO[],
): Comparacao {
  const erros = new Map<number, ErroDaLinha>();
  linhas.forEach((linha) => {
    const erro =
      erroDaUnidade(linha, linhas, unidades) ??
      erroDoMorador(linha) ??
      erroDaPlaca(linha, linhas, unidades, bloqueios);
    if (erro) erros.set(linha.linha, erro);
  });
  const semErro = linhas.filter(({ linha }) => !erros.has(linha));
  semErro.forEach((linha) => {
    const titular = linha.titular ? acharTitular(semErro, linha.unidade) : undefined;
    if (!titular || mesmoNome(titular.nome, linha.nome)) return;
    erros.set(linha.linha, {
      tipo: 'TITULARES',
      motivo: 'A unidade tem dois titulares na planilha',
      dica: 'Deixe só um titular por unidade.',
    });
  });

  const validas = linhas.filter(({ linha }) => !erros.has(linha));
  const emDisputa = linhas.filter(({ linha }) => erros.get(linha)?.tipo === 'TITULARES');
  const titularDefinido = (unidade: Unidade) =>
    emDisputa.some((linha) => mesmaUnidade(linha.unidade, unidade)) ? undefined : acharTitular(validas, unidade);
  const depois = new Map(unidades.map((unidade) => [chaveDaUnidade(unidade.unidade), unidade]));

  const comparadas = linhas.map((linha): LinhaComparada => {
    const erro = erros.get(linha.linha) ?? null;
    if (erro) return { linha, situacao: 'ERRO', mudancas: [], erro };

    const chave = chaveDaUnidade(linha.unidade);
    const existente = depois.get(chave);
    const atual: UnidadeResponseDTO = existente ?? {
      unidade: linha.unidade,
      ramal: acharRamalDaNova(linhas, linha.unidade) ?? '',
      moradores: [],
      veiculos: [],
      vagas: [],
    };
    const { nome, telefone, vagas, veiculo } = linha;
    const morador = atual.moradores.find((candidato) => mesmoNome(candidato.nome, nome));
    const cadastrados = acharUnidade(unidades, linha.unidade)?.moradores ?? [];
    const cadastrado = cadastrados.find((candidato) => mesmoNome(candidato.nome, nome));
    const titularDaPlanilha = titularDefinido(linha.unidade);
    const ficaTitular = mesmoNome(titularDaPlanilha?.nome ?? null, nome);
    const primeiraDaPessoa =
      validas.find((outra) => mesmaUnidade(outra.unidade, linha.unidade) && mesmoNome(outra.nome, nome)) === linha;
    const trocaDeTipo =
      cadastrado && titularDaPlanilha && primeiraDaPessoa && cadastrado.titular !== ficaTitular
        ? `Tipo: ${ficaTitular ? 'de morador para titular' : 'de titular para morador'}`
        : null;
    const mesmoVeiculo = veiculo && atual.veiculos.find(({ placa }) => mesmaPlaca(placa, veiculo.placa));
    const mudancaDoVeiculo = !veiculo
      ? null
      : !mesmoVeiculo
        ? `Placa nova: ${formatarPlaca(veiculo.placa)}`
        : descreverVeiculo(mesmoVeiculo).toLowerCase() !== descreverVeiculo(veiculo).toLowerCase()
          ? `Veículo ${formatarPlaca(veiculo.placa)}: ${descreverVeiculo(veiculo)}`
          : null;

    const mudancas = [
      morador
        ? null
        : descreverNovo(
            !existente,
            ficaTitular,
            cadastrados.find(({ titular }) => titular),
          ),
      trocaDeTipo,
      morador ? mudancaDeTelefone(morador.telefone, telefone) : null,
      existente ? mudancaDeVagas(atual.vagas, vagas) : null,
      mudancaDoVeiculo,
    ].filter((mudanca) => mudanca !== null);

    if (mudancas.length === 0) return { linha, situacao: 'IGUAL', mudancas, erro: null };

    const veiculoGuardado = veiculo && { ...veiculo, placa: formatarPlaca(veiculo.placa), cor: veiculo.cor.toLowerCase() };
    depois.set(chave, {
      ...atual,
      vagas: vagas && vagas.length > 0 ? vagas : atual.vagas,
      moradores: morador
        ? atual.moradores.map((candidato) =>
            candidato === morador ? { ...morador, telefone: telefone ?? morador.telefone } : candidato,
          )
        : [...atual.moradores, { nome, telefone, titular: false }],
      veiculos: !veiculoGuardado
        ? atual.veiculos
        : mesmoVeiculo
          ? atual.veiculos.map((candidato) => (candidato === mesmoVeiculo ? veiculoGuardado : candidato))
          : [...atual.veiculos, veiculoGuardado],
    });
    return { linha, situacao: morador ? 'ALTERADO' : 'NOVO', mudancas, erro: null };
  });

  const comTitular = [...depois.values()].map((unidade) =>
    acharUnidade(unidades, unidade.unidade) === unidade && !titularDefinido(unidade.unidade)
      ? unidade
      : definirTitular(unidade, titularDefinido(unidade.unidade)?.nome),
  );
  return { linhas: comparadas, unidades: ordenarUnidades(comTitular) };
}

export interface ResumoDaPlanilha {
  novos: number;
  alterados: number;
  iguais: number;
  comErro: number;
}

export function resumirPlanilha(linhas: readonly LinhaComparada[]): ResumoDaPlanilha {
  const contar = (procurada: LinhaComparada['situacao']) => linhas.filter(({ situacao }) => situacao === procurada).length;
  return { novos: contar('NOVO'), alterados: contar('ALTERADO'), iguais: contar('IGUAL'), comErro: contar('ERRO') };
}

export type Correcao =
  | { tipo: 'UNIDADE'; unidade: Unidade }
  | { tipo: 'PLACA'; placa: string }
  | { tipo: 'TITULARES'; titular: string };

export function corrigirLinha(
  linhas: readonly LinhaDaPlanilhaDTO[],
  numero: number,
  correcao: Correcao,
): LinhaDaPlanilhaDTO[] {
  const corrigida = linhas.find(({ linha }) => linha === numero);
  return linhas.map((linha) => {
    if (correcao.tipo === 'TITULARES') {
      return corrigida && mesmaUnidade(linha.unidade, corrigida.unidade)
        ? { ...linha, titular: mesmoNome(linha.nome, correcao.titular) }
        : linha;
    }
    if (linha !== corrigida) return linha;
    if (correcao.tipo === 'UNIDADE') return { ...linha, unidade: correcao.unidade };
    return { ...linha, veiculo: linha.veiculo && { ...linha.veiculo, placa: formatarPlaca(correcao.placa) } };
  });
}

export function validarCorrecao(
  linhas: readonly LinhaDaPlanilhaDTO[],
  numero: number,
  correcao: Correcao,
  unidades: readonly UnidadeResponseDTO[],
  bloqueios: readonly BloqueioResponseDTO[],
): string | null {
  if (correcao.tipo === 'PLACA' && !correcao.placa.trim()) return 'Digite a placa.';
  if (correcao.tipo === 'PLACA' && !placaValida(correcao.placa)) return 'Use ABC-1234 ou ABC1D23.';
  const corrigidas = corrigirLinha(linhas, numero, correcao);
  const erro = compararPlanilha(corrigidas, unidades, bloqueios).linhas.find(({ linha }) => linha.linha === numero)?.erro;
  return erro?.tipo === correcao.tipo ? `${erro.motivo}.` : null;
}

export function listarTitulares(linhas: readonly LinhaDaPlanilhaDTO[], unidade: Unidade): LinhaDaPlanilhaDTO[] {
  return linhas.filter((linha) => linha.titular && mesmaUnidade(linha.unidade, unidade));
}

export function descreverCorrecao({ linha, situacao }: LinhaComparada, correcao: Correcao): string {
  const feita = {
    UNIDADE: () => `${linha.nome}, agora na ${formatarUnidade(linha.unidade)}.`,
    PLACA: () => `${linha.nome}, placa ${linha.veiculo?.placa ?? ''}.`,
    TITULARES: () =>
      `${correcao.tipo === 'TITULARES' ? correcao.titular : ''} é titular da ${formatarUnidade(linha.unidade)}.`,
  }[correcao.tipo]();
  if (situacao === 'ERRO') return `${feita} A linha ainda tem outro erro.`;
  return `${feita} ${situacao === 'IGUAL' ? 'A linha ficou igual ao cadastro.' : 'A linha passou para “Mudanças”.'}`;
}

export function contarMudancas(total: number): string {
  return `${total} ${total === 1 ? 'mudança' : 'mudanças'}`;
}

export function descreverForaDaPlanilha(total: number): string {
  if (total === 0) return 'Todas as linhas entraram.';
  return total === 1 ? 'A linha com erro ficou de fora.' : `As ${total} linhas com erro ficaram de fora.`;
}

const COLUNAS_DO_MODELO = ['Bloco', 'Número', 'Ramal', 'Nome', 'Telefone', 'Tipo', 'Vagas', 'Modelo', 'Cor', 'Placa'];
const EXEMPLOS_DO_MODELO = [
  ['A', '101', '', 'Maria Exemplo', '(11) 90000-0001', 'Titular', '12', 'Fiat Argo', 'Branco', 'ABC1D23'],
  ['A', '101', '', 'João Exemplo', '', 'Morador', '', '', '', ''],
  ['Casa', '01', '', 'Ana Exemplo', '(11) 90000-0002', 'Titular', '', '', '', ''],
];

export function montarPlanilhaModelo(): string {
  return `\uFEFF${[COLUNAS_DO_MODELO, ...EXEMPLOS_DO_MODELO].map((linha) => linha.join(';')).join('\r\n')}\r\n`;
}
