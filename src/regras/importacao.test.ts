import { expect, it } from 'vitest';
import { LINHAS_DA_PLANILHA } from '@/mocks/planilha';
import { UNIDADES } from '@/mocks/unidades';
import type { LinhaDaPlanilhaDTO } from '@/types/dto/importacao';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import {
  compararPlanilha,
  conferirArquivos,
  corrigirLinha,
  descreverCorrecao,
  listarTitulares,
  montarPlanilhaModelo,
  resumirPlanilha,
  validarCorrecao,
} from './importacao';
import type { Correcao } from './importacao';

const comparar = (linhas: readonly LinhaDaPlanilhaDTO[], unidades: readonly UnidadeResponseDTO[] = UNIDADES) =>
  compararPlanilha(linhas, unidades, []);
const B304: Unidade = { bloco: 'B', apartamento: '304' };
const montar = (dados: Partial<LinhaDaPlanilhaDTO>, linha = 2): LinhaDaPlanilhaDTO => ({
  linha,
  unidade: B304,
  ramal: null,
  nome: 'Renata Dias',
  telefone: null,
  titular: false,
  vagas: null,
  veiculo: null,
  ...dados,
});
const achar = (unidades: UnidadeResponseDTO[], unidade: Unidade) =>
  unidades.find((candidata) => chaveDaUnidade(candidata.unidade) === chaveDaUnidade(unidade));
const naLinha = (linhas: readonly LinhaDaPlanilhaDTO[], numero: number) => {
  const encontrada = comparar(linhas).linhas.find(({ linha }) => linha.linha === numero);
  if (!encontrada) throw new Error('linha não encontrada');
  return encontrada;
};

it('confere o tipo e a quantidade de arquivos', () => {
  expect(conferirArquivos([{ name: 'moradores.XLSX', size: 10 }])).toBeNull();
  expect(conferirArquivos([{ name: 'moradores.csv', size: 10 }])).toBeNull();
  expect(conferirArquivos([{ name: 'moradores.pdf', size: 10 }])?.titulo).toBe('Não deu para ler “moradores.pdf”');
  expect(conferirArquivos([{ name: 'moradores.csv', size: 0 }])?.texto).toBe('O arquivo está vazio.');
  expect(conferirArquivos([{ name: 'a.csv', size: 1 }, { name: 'b.csv', size: 1 }])?.titulo).toBe('Envie uma planilha por vez');
  expect(conferirArquivos([])).not.toBeNull();
});

it('separa as 142 linhas do exemplo em novas, alteradas, iguais e com erro', () => {
  const { linhas } = comparar(LINHAS_DA_PLANILHA);
  expect(linhas).toHaveLength(142);
  expect(resumirPlanilha(linhas)).toEqual({ novos: 9, alterados: 14, iguais: 116, comErro: 3 });
  expect(linhas.flatMap(({ linha, erro }) => (erro ? [`${linha.linha}: ${erro.motivo}`] : []))).toEqual([
    '47: O apartamento 909 não existe no Bloco B',
    '72: A placa “AB-12” não está em um formato válido',
    '95: A unidade tem dois titulares na planilha',
  ]);
});

it('descreve o que muda em cada linha', () => {
  const mudancas = [12, 13, 31, 63, 82, 88, 100, 101, 142, 143].map((numero) => naLinha(LINHAS_DA_PLANILHA, numero).mudancas);
  expect(mudancas).toEqual([
    ['Titular novo na unidade'],
    ['Morador novo'],
    ['Vaga: de 111 para 115'],
    ['Placa nova: TFR8B21'],
    [expect.stringMatching(/^Vagas: de \d+ para 191 e 192$/)],
    ['Telefone: final 3105 para 7781'],
    ['Tipo: de titular para morador'],
    ['Tipo: de morador para titular'],
    ['Unidade nova, com titular'],
    ['Morador novo'],
  ]);
});

it('não mexe em quem não está na planilha nem apaga com célula vazia', () => {
  const { linhas, unidades } = comparar([montar({})]);
  expect(linhas[0]?.situacao).toBe('IGUAL');
  expect(unidades).toEqual([...UNIDADES]);

  const comNovo = achar(comparar([montar({ nome: 'Tiago Melo' })]).unidades, B304);
  expect(comNovo?.moradores.map(({ nome, titular }) => [nome, titular])).toEqual([
    ['Renata Dias', true],
    ['Pedro Dias', false],
    ['Alice Dias', false],
    ['Tiago Melo', false],
  ]);
});

it('troca o titular em qualquer ordem das linhas', () => {
  const renata = { nome: 'Renata Dias', titular: false };
  const pedro = { nome: 'Pedro Dias', titular: true };
  [
    [montar(renata, 2), montar(pedro, 3)],
    [montar(pedro, 2), montar(renata, 3)],
    [montar(pedro, 2)],
  ].forEach((planilha) => {
    const { linhas, unidades } = comparar(planilha);
    expect(linhas.every(({ situacao }) => situacao === 'ALTERADO')).toBe(true);
    const titulares = achar(unidades, B304)?.moradores.filter(({ titular }) => titular);
    expect(titulares?.map(({ nome }) => nome)).toEqual(['Pedro Dias']);
  });
});

it('avisa quem perde o lugar de titular e não deixa a unidade sem titular', () => {
  const novo = comparar([montar({ nome: 'Tiago Melo', titular: true })]);
  expect(novo.linhas[0]?.mudancas).toEqual(['Titular novo, no lugar de Renata Dias']);
  const comErro = comparar([
    montar({ titular: false }),
    montar({ nome: 'Pedro Dias', titular: true, veiculo: { modelo: 'Fiat Uno', cor: 'azul', placa: 'X1' } }, 3),
  ]);
  expect(comErro.linhas.map(({ situacao }) => situacao)).toEqual(['IGUAL', 'ERRO']);
  expect(achar(comErro.unidades, B304)?.moradores[0]).toMatchObject({ nome: 'Renata Dias', titular: true });
});

it('não troca o titular enquanto a planilha tiver dois', () => {
  const { linhas, unidades } = comparar([
    montar({ nome: 'Pedro Dias', titular: true }),
    montar({ nome: 'Alice Dias', titular: true }, 3),
  ]);
  expect(linhas.map(({ situacao }) => situacao)).toEqual(['IGUAL', 'ERRO']);
  expect(achar(unidades, B304)?.moradores[0]).toMatchObject({ nome: 'Renata Dias', titular: true });
});

it('aceita a mesma pessoa em duas linhas, com um veículo em cada', () => {
  const { linhas, unidades } = comparar([
    montar({ titular: true, veiculo: { modelo: 'Fiat Uno', cor: 'azul', placa: 'KLM1A11' } }),
    montar({ titular: true, veiculo: { modelo: 'Fiat Argo', cor: 'preto', placa: 'KLM-2222' } }, 3),
  ]);
  expect(linhas.map(({ mudancas }) => mudancas)).toEqual([['Placa nova: KLM1A11'], ['Placa nova: KLM-2222']]);
  expect(achar(unidades, B304)?.veiculos).toHaveLength(3);
  expect(achar(unidades, B304)?.moradores).toHaveLength(3);
});

it('recusa placa de outra unidade, placa bloqueada, ramal repetido, nome incompleto e telefone errado', () => {
  const veiculo = { modelo: 'Fiat Argo', cor: 'branco' };
  const motivo = (dados: Partial<LinhaDaPlanilhaDTO>) =>
    compararPlanilha([montar(dados)], UNIDADES, [
      { id: 1, nome: null, placa: 'ZZZ9Z99', motivo: '', bloqueadoPor: '', data: '', bloqueadoEm: '' },
    ]).linhas[0]?.erro;
  expect(motivo({ veiculo: { ...veiculo, placa: 'RTB5C20' } })?.motivo).toBe('A placa RTB5C20 já é da A — 102');
  expect(motivo({ veiculo: { ...veiculo, placa: 'ZZZ9Z99' } })?.motivo).toBe('A placa ZZZ9Z99 está bloqueada');
  expect(motivo({ unidade: { casa: '20' }, ramal: '2304' })?.motivo).toBe('O ramal 2304 já é da B — 304');
  expect(motivo({ unidade: { casa: '20' } })).toMatchObject({ tipo: 'UNIDADE', motivo: 'A Casa 20 não existe' });
  expect(motivo({ nome: 'Renata' })?.tipo).toBe('SO_NA_PLANILHA');
  expect(motivo({ telefone: '123' })?.tipo).toBe('SO_NA_PLANILHA');
});

it('corrige cada tipo de erro e leva a linha para as mudanças', () => {
  const resultado = (numero: number, correcao: Correcao) => {
    const linhas = corrigirLinha(LINHAS_DA_PLANILHA, numero, correcao);
    return {
      resumo: resumirPlanilha(comparar(linhas).linhas),
      texto: descreverCorrecao(naLinha(linhas, numero), correcao),
    };
  };
  expect(resultado(72, { tipo: 'PLACA', placa: 'abc1d23' })).toEqual({
    resumo: { novos: 9, alterados: 15, iguais: 116, comErro: 2 },
    texto: 'Bianca Leal, placa ABC1D23. A linha passou para “Mudanças”.',
  });
  expect(resultado(47, { tipo: 'UNIDADE', unidade: { bloco: 'B', apartamento: '606' } })).toEqual({
    resumo: { novos: 10, alterados: 14, iguais: 116, comErro: 2 },
    texto: 'Otávio Lemos, agora na B — 606. A linha passou para “Mudanças”.',
  });
  expect(resultado(95, { tipo: 'TITULARES', titular: 'Hugo Prates' })).toEqual({
    resumo: { novos: 9, alterados: 16, iguais: 115, comErro: 2 },
    texto: 'Hugo Prates é titular da A — 602. A linha passou para “Mudanças”.',
  });
  expect(resultado(95, { tipo: 'TITULARES', titular: 'Elisa Prates' })).toEqual({
    resumo: { novos: 9, alterados: 14, iguais: 117, comErro: 2 },
    texto: 'Elisa Prates é titular da A — 602. A linha ficou igual ao cadastro.',
  });
  expect(resultado(72, { tipo: 'PLACA', placa: 'RTB5C20' }).texto).toContain('ainda tem outro erro');
  expect(listarTitulares(LINHAS_DA_PLANILHA, { bloco: 'A', apartamento: '602' }).map(({ linha }) => linha)).toEqual([94, 95]);
});

it('segura a correção que ainda deixa o mesmo erro', () => {
  const validar = (numero: number, correcao: Correcao) => validarCorrecao(LINHAS_DA_PLANILHA, numero, correcao, UNIDADES, []);
  expect(validar(72, { tipo: 'PLACA', placa: ' ' })).toBe('Digite a placa.');
  expect(validar(72, { tipo: 'PLACA', placa: 'AB-12' })).toBe('Use ABC-1234 ou ABC1D23.');
  expect(validar(72, { tipo: 'PLACA', placa: 'RTB5C20' })).toBe('A placa RTB5C20 já é da A — 102.');
  expect(validar(72, { tipo: 'PLACA', placa: 'ABC1D23' })).toBeNull();
  expect(validar(47, { tipo: 'UNIDADE', unidade: { bloco: 'B', apartamento: '606' } })).toBeNull();
  expect(validar(95, { tipo: 'TITULARES', titular: 'Hugo Prates' })).toBeNull();
});

it('monta a planilha modelo com colunas e exemplos do mesmo tamanho', () => {
  const linhas = montarPlanilhaModelo().replace('\uFEFF', '').trim().split('\r\n');
  expect(linhas).toHaveLength(4);
  expect(new Set(linhas.map((linha) => linha.split(';').length))).toEqual(new Set([10]));
});
