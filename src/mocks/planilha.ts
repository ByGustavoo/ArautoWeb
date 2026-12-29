import type { LinhaDaPlanilhaDTO } from '@/types/dto/importacao';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { mesmoNome } from '@/utils/mesmaPessoa';
import { UNIDADES } from './unidades';

const TOTAL_DE_LINHAS = 142;
const PRIMEIRA_LINHA = 2;

const apto = (bloco: string, apartamento: string): Unidade => ({ bloco, apartamento });
const casa = (numero: string): Unidade => ({ casa: numero });

function preencher(
  linha: number,
  unidade: Unidade,
  nome: string,
  dados: Partial<Omit<LinhaDaPlanilhaDTO, 'linha' | 'unidade' | 'nome'>> = {},
): LinhaDaPlanilhaDTO {
  const chave = chaveDaUnidade(unidade);
  const cadastrada = UNIDADES.find((candidata) => chaveDaUnidade(candidata.unidade) === chave);
  const morador = cadastrada?.moradores.find((candidato) => mesmoNome(candidato.nome, nome));
  return {
    linha,
    unidade,
    nome,
    ramal: null,
    telefone: morador?.telefone ?? null,
    titular: morador?.titular ?? false,
    vagas: null,
    veiculo: null,
    ...dados,
  };
}

const COM_NOVIDADE: LinhaDaPlanilhaDTO[] = [
  preencher(12, apto('A', '104'), 'Vera Pacheco', { titular: true, telefone: '(11) 90000-4412' }),
  preencher(13, apto('A', '104'), 'Caio Pacheco'),
  preencher(19, apto('A', '102'), 'Célia Barros', { telefone: '(11) 90000-6620' }),
  preencher(26, apto('A', '203'), 'Nilo Rocha'),
  preencher(31, apto('A', '205'), 'Lara Pires', { vagas: ['115'] }),
  preencher(38, apto('A', '306'), 'Júlio Amaral', { telefone: '(11) 90000-9034' }),
  preencher(44, apto('A', '503'), 'Lúcia Neri', { telefone: '(11) 90000-2718' }),
  preencher(47, apto('B', '909'), 'Otávio Lemos', { telefone: '(11) 90000-5190' }),
  preencher(52, apto('B', '101'), 'Marta Siqueira', { vagas: ['160'] }),
  preencher(55, apto('B', '203'), 'Paula Serra', { telefone: '(11) 90000-3387' }),
  preencher(58, apto('B', '304'), 'Pedro Dias', { telefone: '(11) 90000-8145' }),
  preencher(63, apto('B', '506'), 'Artur Gomes', { veiculo: { modelo: 'Fiat Toro', cor: 'cinza', placa: 'TFR8B21' } }),
  preencher(69, apto('B', '702'), 'Rui Teixeira', { veiculo: { modelo: 'Honda City', cor: 'prata', placa: 'SHK2F64' } }),
  preencher(72, apto('C', '303'), 'Bianca Leal', { veiculo: { modelo: 'Fiat Mobi', cor: 'branco', placa: 'AB-12' } }),
  preencher(77, apto('C', '101'), 'Breno Viana'),
  preencher(82, apto('C', '201'), 'Regina Vasques', { vagas: ['191', '192'] }),
  preencher(88, apto('C', '105'), 'Milena Castro', { telefone: '(11) 90000-7781' }),
  preencher(94, apto('A', '602'), 'Elisa Prates'),
  preencher(95, apto('A', '602'), 'Hugo Prates', { titular: true }),
  preencher(100, apto('C', '304'), 'Edson Falcone', { titular: false }),
  preencher(101, apto('C', '304'), 'Lia Falcone', { titular: true }),
  preencher(107, apto('C', '604'), 'Fernanda Lopes', { telefone: '(11) 90000-1256' }),
  preencher(119, casa('05'), 'Ravi Antunes'),
  preencher(123, casa('08'), 'Ivo Sampaio', { telefone: '(11) 90000-6093' }),
  preencher(128, casa('09'), 'Tainara Luz', { telefone: '(11) 90000-4471' }),
  preencher(142, casa('13'), 'Davi Rezende', { ramal: '4013', titular: true, telefone: '(11) 90000-7302' }),
  preencher(143, casa('13'), 'Luísa Rezende'),
];

const JA_CADASTRADOS = UNIDADES.flatMap(({ unidade, moradores }) =>
  moradores
    .filter(
      ({ nome }) =>
        !COM_NOVIDADE.some(
          (linha) => linha.nome === nome && chaveDaUnidade(linha.unidade) === chaveDaUnidade(unidade),
        ),
    )
    .map(({ nome }) => ({ unidade, nome })),
);

const LINHAS_LIVRES = Array.from({ length: TOTAL_DE_LINHAS }, (_, indice) => indice + PRIMEIRA_LINHA).filter(
  (numero) => !COM_NOVIDADE.some(({ linha }) => linha === numero),
);

export const LINHAS_DA_PLANILHA: readonly LinhaDaPlanilhaDTO[] = [
  ...COM_NOVIDADE,
  ...LINHAS_LIVRES.flatMap((linha, indice) => {
    const morador = JA_CADASTRADOS[indice];
    return morador ? [preencher(linha, morador.unidade, morador.nome)] : [];
  }),
].sort((a, b) => a.linha - b.linha);
