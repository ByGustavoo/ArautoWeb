import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { TipoPessoa } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { diasEntre } from '@/utils/datas';
import { AUTORIZACOES } from './autorizacoes';
import { ENTRADAS_DE_HOJE } from './entradas';
import { AGORA_FICTICIO } from './relogio';
import { TURNO_ATUAL } from './turno';
import { UNIDADES, acharUnidade } from './unidades';
import { PESSOAS_CONHECIDAS, VISITAS_ANTERIORES } from './visitas';

interface PessoaFrequente {
  nome: string;
  tipo: TipoPessoa;
  empresa: string | null;
  placa: string | null;
  unidade: Unidade | null;
}

interface TotalDoDia {
  dia: string;
  visitantes: number;
  entregadores: number;
}

const DIAS_COM_MOVIMENTO = 90;
const DIAS_NO_CALENDARIO = 30;
export const DIAS_POR_JANELA = 30;
const ULTIMO_DIA = Date.UTC(2026, 11, 26);
const MS_POR_DIA = 86_400_000;
const ENTRADAS_POR_DIA_DA_SEMANA = [34, 36, 33, 37, 44, 47, 40];
const MOVIMENTO_A_CADA_DUAS_HORAS = [1, 0, 0, 3, 11, 13, 15, 18, 14, 19, 16, 6];
const ENTRADAS_POR_JANELA: Record<string, number> = {
  'b-304': 31,
  'a-503': 28,
  'c-201': 24,
  'casa-08': 22,
  'b-702': 19,
  'a-102': 17,
};
export const RITMO_POR_JANELA = [1, 0.87, 0.93];
const FIM_DAS_ENTREGAS_GERADAS: Record<string, string> = { 'b-304': '2026-12-19' };

const NOMES = ['Alberto', 'Bianca', 'César', 'Daniela', 'Everton', 'Fabiana', 'Geraldo', 'Heloísa', 'Ivan', 'Janaína', 'Kauã', 'Larissa', 'Mateus', 'Natália', 'Osvaldo', 'Queila', 'Roberto', 'Silvana', 'Túlio', 'Valéria', 'William'];
const SOBRENOMES = ['Antunes', 'Bastos', 'Cardoso', 'Dantas', 'Evangelista', 'Furtado', 'Galvão', 'Lobato', 'Macedo', 'Peixoto', 'Salgado'];
const EMPRESAS = ['iFood', 'Mercado Livre', 'Correios', 'Amazon', 'Rappi', 'Jadlog', 'Shopee'];

const NEGADAS_ANTERIORES = [
  { dataHora: '2026-12-23T19:42', visitante: 11, motivo: 'O morador não reconheceu a pessoa' },
  { dataHora: '2026-12-18T10:27', visitante: 24, motivo: null },
  { dataHora: '2026-12-14T16:05', visitante: 37, motivo: 'Ninguém atendeu o interfone' },
  { dataHora: '2026-12-09T20:18', visitante: 48, motivo: 'O morador pediu para voltar outro dia' },
  { dataHora: '2026-12-03T14:33', visitante: 59, motivo: null },
  { dataHora: '2026-11-29T11:50', visitante: 66, motivo: 'Vendas sem autorização' },
  { dataHora: '2026-11-22T18:14', visitante: 5, motivo: 'O morador não reconheceu a pessoa' },
  { dataHora: '2026-11-15T09:36', visitante: 31, motivo: null },
  { dataHora: '2026-11-07T21:02', visitante: 43, motivo: 'Ninguém atendeu o interfone' },
  { dataHora: '2026-11-01T15:47', visitante: 72, motivo: null },
  { dataHora: '2026-10-24T13:20', visitante: 17, motivo: 'Vendas sem autorização' },
  { dataHora: '2026-10-16T19:08', visitante: 54, motivo: 'O morador pediu para voltar outro dia' },
  { dataHora: '2026-10-08T10:55', visitante: 2, motivo: null },
  { dataHora: '2026-10-01T17:31', visitante: 60, motivo: 'Ninguém atendeu o interfone' },
];

const ENTRADA_REGISTRADA = { situacao: 'REGISTRADA', autorizacao: null, motivo: null, anulacao: null } as const;

function nomear(indice: number): string {
  const volta = Math.floor(indice / NOMES.length);
  return `${NOMES[indice % NOMES.length]} ${SOBRENOMES[(indice * 3 + volta) % SOBRENOMES.length]}`;
}

function inventarPlaca(indice: number): string {
  const letra = (valor: number) => String.fromCharCode(65 + (valor % 26));
  const numero = (valor: number) => String(valor % 10);
  return `${letra(indice * 5 + 2)}${letra(indice * 11 + 7)}${letra(indice * 3 + 15)}${numero(indice)}${letra(indice % 10)}${numero(indice * 7 + 3)}${numero(indice * 3 + 1)}`;
}

const UNIDADES_VISITADAS = UNIDADES.filter(
  ({ unidade, moradores }) => moradores.length > 0 && !(chaveDaUnidade(unidade) in ENTRADAS_POR_JANELA),
);

const unidadeSorteada = (indice: number) => UNIDADES_VISITADAS[indice % UNIDADES_VISITADAS.length] ?? null;

const VISITANTES: PessoaFrequente[] = Array.from({ length: 80 }, (_, indice) => ({
  nome: nomear(indice),
  tipo: 'VISITANTE',
  empresa: null,
  placa: indice % 3 === 0 ? inventarPlaca(indice) : null,
  unidade: unidadeSorteada(indice * 17 + 5)?.unidade ?? null,
}));

const ENTREGADORES: PessoaFrequente[] = Array.from({ length: 26 }, (_, indice) => ({
  nome: nomear(indice + VISITANTES.length),
  tipo: 'ENTREGADOR',
  empresa: EMPRESAS[indice % EMPRESAS.length] ?? null,
  placa: indice % 4 === 0 ? inventarPlaca(indice + VISITANTES.length) : null,
  unidade: null,
}));

export const PESSOAS_FREQUENTES: readonly PessoaFrequente[] = [...VISITANTES, ...ENTREGADORES];

export const TOTAIS_POR_DIA: readonly TotalDoDia[] = Array.from({ length: DIAS_COM_MOVIMENTO }, (_, posicao) => {
  const atras = DIAS_COM_MOVIMENTO - 1 - posicao;
  const data = new Date(ULTIMO_DIA - atras * MS_POR_DIA);
  const base = ENTRADAS_POR_DIA_DA_SEMANA[data.getUTCDay()] ?? 0;
  const variacao = 5 * Math.sin(atras * 2.3) + 3 * Math.cos(atras * 1.1) + (atras < 9 ? 4 : 0);
  const total = atras === 0 ? ENTRADAS_DE_HOJE.length : Math.round(base + variacao);
  const entregadores =
    atras === 0
      ? ENTRADAS_DE_HOJE.filter(({ tipo }) => tipo === 'ENTREGADOR').length
      : Math.round(total * (0.41 + 0.05 * Math.sin(atras)));
  return { dia: data.toISOString().slice(0, 10), visitantes: total - entregadores, entregadores };
});

export const PRIMEIRO_DIA_COM_MOVIMENTO = TOTAIS_POR_DIA[DIAS_COM_MOVIMENTO - DIAS_NO_CALENDARIO]?.dia ?? '';

function sortearHora(posicao: number, total: number, semente: number): string {
  const soma = MOVIMENTO_A_CADA_DUAS_HORAS.reduce((acumulado, peso) => acumulado + peso, 0);
  let falta = ((posicao + 0.5) / total) * soma;
  const faixa = MOVIMENTO_A_CADA_DUAS_HORAS.findIndex((peso) => {
    if (falta <= peso && peso > 0) return true;
    falta -= peso;
    return false;
  });
  const dentroDaFaixa = (falta / (MOVIMENTO_A_CADA_DUAS_HORAS[faixa] ?? 1)) * 110;
  const minutos = faixa * 120 + Math.floor(dentroDaFaixa) + ((posicao * 7 + semente * 5) % 9);
  return `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
}

export function porteiroDe(dataHora: string): string {
  const hora = Number(dataHora.slice(11, 13));
  if (hora < 6 || hora >= 18) return 'Joana Melo';
  return new Date(`${dataHora.slice(0, 10)}T00:00:00Z`).getUTCDay() === 0 ? 'Antônio Farias' : 'Marcos Ribeiro';
}

export function janelaDe(dataHora: string): number {
  return Math.floor(diasEntre(dataHora, AGORA_FICTICIO) / DIAS_POR_JANELA);
}

function quemLiberou(destino: UnidadeResponseDTO | null, sorteio: number): string | null {
  const moradores = destino?.moradores ?? [];
  return moradores[sorteio % 3 === 0 ? moradores.length - 1 : 0]?.nome ?? null;
}

type EntradaSemId = Omit<RegistroDeEntradaResponseDTO, 'id'>;

const CONHECIDAS: EntradaSemId[] = VISITAS_ANTERIORES.map(({ nome, dataHora, unidade, morador, porteiro }) => {
  const pessoa = PESSOAS_CONHECIDAS.find((conhecida) => conhecida.nome === nome);
  return {
    ...ENTRADA_REGISTRADA,
    nome,
    dataHora,
    unidade,
    porteiro,
    tipo: pessoa?.tipo ?? 'VISITANTE',
    empresa: pessoa?.empresa ?? null,
    placa: pessoa?.placa ?? null,
    liberadoPor: morador,
  };
});

function gerarDia({ dia, visitantes, entregadores }: TotalDoDia, semente: number): EntradaSemId[] {
  const jaRegistradas = CONHECIDAS.filter(({ dataHora }) => dataHora.startsWith(dia));
  const contar = (tipo: TipoPessoa) => jaRegistradas.filter((entrada) => entrada.tipo === tipo).length;
  const totalDeEntregadores = entregadores - contar('ENTREGADOR');
  const total = visitantes - contar('VISITANTE') + totalDeEntregadores;
  const entregasAte = (posicao: number) => Math.floor((posicao * totalDeEntregadores) / total);

  return Array.from({ length: total }, (_, posicao) => {
    const entregas = entregasAte(posicao);
    const ehEntrega = entregasAte(posicao + 1) > entregas;
    const pessoa = ehEntrega
      ? ENTREGADORES[(semente * 5 + entregas * 7) % ENTREGADORES.length]
      : VISITANTES[(semente * 13 + (posicao - entregas) * 7) % VISITANTES.length];
    if (!pessoa) return [];
    const destino = pessoa.unidade ? acharUnidade(pessoa.unidade) : unidadeSorteada(semente * 19 + posicao * 31);
    const dataHora = `${dia}T${sortearHora(posicao, total, semente)}`;
    return [
      {
        ...ENTRADA_REGISTRADA,
        ...pessoa,
        unidade: destino?.unidade ?? null,
        dataHora,
        liberadoPor: quemLiberou(destino, posicao + semente),
        porteiro: porteiroDe(dataHora),
      },
    ];
  }).flat();
}

function reservarParaAsMaisVisitadas(geradas: EntradaSemId[]): EntradaSemId[] {
  const destinos = new Map<EntradaSemId, UnidadeResponseDTO>();
  const fixas = [...CONHECIDAS, ...ENTRADAS_DE_HOJE];
  const janelas = Array.from({ length: DIAS_COM_MOVIMENTO / DIAS_POR_JANELA }, (_, janela) => janela);

  for (const janela of janelas) {
    const entregas = geradas.filter(({ tipo, dataHora }) => tipo === 'ENTREGADOR' && janelaDe(dataHora) === janela);
    for (const [chave, total] of Object.entries(ENTRADAS_POR_JANELA)) {
      const destino = UNIDADES.find(({ unidade }) => chaveDaUnidade(unidade) === chave);
      if (!destino) continue;
      const daUnidade = fixas.filter(
        ({ unidade, dataHora }) => unidade && chaveDaUnidade(unidade) === chave && janelaDe(dataHora) === janela,
      );
      const faltam = Math.round(total * (RITMO_POR_JANELA[janela] ?? 1)) - daUnidade.length;
      const fim = FIM_DAS_ENTREGAS_GERADAS[chave];
      const livres = entregas.filter((entrega) => !destinos.has(entrega) && (!fim || entrega.dataHora < fim));
      for (let posicao = 0; posicao < faltam; posicao += 1) {
        const entrega = livres[Math.floor(((posicao + 0.5) * livres.length) / faltam)];
        if (entrega) destinos.set(entrega, destino);
      }
    }
  }

  return geradas.map((entrada, indice) => {
    const destino = destinos.get(entrada);
    return destino ? { ...entrada, unidade: destino.unidade, liberadoPor: quemLiberou(destino, indice) } : entrada;
  });
}

const NEGADAS: EntradaSemId[] = NEGADAS_ANTERIORES.flatMap(({ dataHora, visitante, motivo }) => {
  const pessoa = VISITANTES[visitante];
  if (!pessoa) return [];
  return [
    {
      ...ENTRADA_REGISTRADA,
      ...pessoa,
      dataHora,
      situacao: 'NEGADA' as const,
      liberadoPor: null,
      porteiro: porteiroDe(dataHora),
      motivo,
    },
  ];
});

const DE_HOJE: RegistroDeEntradaResponseDTO[] = ENTRADAS_DE_HOJE.map((entrada) => {
  const autorizacao = AUTORIZACOES.find(({ entrouEm, nome }) => entrouEm !== null && nome === entrada.nome);
  return {
    ...ENTRADA_REGISTRADA,
    ...entrada,
    liberadoPor: acharUnidade(entrada.unidade)?.moradores[0]?.nome ?? null,
    autorizacao: autorizacao ? { id: autorizacao.id, validade: autorizacao.validade } : null,
    porteiro: TURNO_ATUAL.porteiro,
  };
});

const FORA_DO_TOTAL_DE_HOJE: RegistroDeEntradaResponseDTO[] = [
  {
    ...ENTRADA_REGISTRADA,
    id: 9001,
    nome: 'Edson Falcão',
    tipo: 'VISITANTE',
    empresa: null,
    placa: 'GHT-5031',
    unidade: { bloco: 'B', apartamento: '101' },
    dataHora: '2026-12-26T11:36',
    situacao: 'NEGADA',
    liberadoPor: null,
    porteiro: TURNO_ATUAL.porteiro,
    motivo: 'Está bloqueado e insistiu em entrar',
  },
  {
    ...ENTRADA_REGISTRADA,
    id: 9002,
    nome: 'Lívia Duarte',
    tipo: 'VISITANTE',
    empresa: null,
    placa: null,
    unidade: { casa: '03' },
    dataHora: '2026-12-26T10:49',
    situacao: 'ANULADA',
    liberadoPor: 'Hugo Sales',
    porteiro: TURNO_ATUAL.porteiro,
    anulacao: { por: TURNO_ATUAL.porteiro, em: '2026-12-26T10:51' },
  },
];

export const MOVIMENTO: readonly RegistroDeEntradaResponseDTO[] = [
  ...DE_HOJE,
  ...FORA_DO_TOTAL_DE_HOJE,
  ...[...CONHECIDAS, ...NEGADAS, ...reservarParaAsMaisVisitadas(TOTAIS_POR_DIA.slice(0, -1).flatMap(gerarDia))].map((entrada, indice) => ({
    ...entrada,
    id: 10_001 + indice,
  })),
];
