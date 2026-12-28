import { expect, it } from 'vitest';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import {
  FILTRO_DE_CASAS,
  FILTRO_DE_TODAS,
  UNIDADE_VAZIA,
  descreverMoradores,
  destacarNome,
  filtrarUnidades,
  ordenarUnidades,
  prepararUnidade,
  resumirUnidades,
  separarVagas,
  sugerirRamal,
  validarUnidade,
} from './unidades';

const moradia = (unidade: Unidade, nomes: string[], placas: string[] = []): UnidadeResponseDTO => ({
  unidade,
  ramal: sugerirRamal(unidade),
  vagas: [],
  moradores: nomes.map((nome, posicao) => ({ nome, telefone: null, titular: posicao === 0 })),
  veiculos: placas.map((placa) => ({ placa, modelo: 'Fiat Argo branco' })),
});

const A_102 = moradia({ bloco: 'A', apartamento: '102' }, ['Célia Barros', 'Nilton Barros'], ['RTB5C20']);
const A_104 = moradia({ bloco: 'A', apartamento: '104' }, []);
const B_306 = moradia({ bloco: 'B', apartamento: '306' }, ['Júlio Amaral', 'Vera Barros', 'Rui Barros']);
const CASA_03 = moradia({ casa: '03' }, ['Hugo Sales']);
const TODAS = [A_102, A_104, B_306, CASA_03];

const formulario = (mudanca: Partial<typeof UNIDADE_VAZIA>) => ({ ...UNIDADE_VAZIA, bloco: 'A', numero: '107', ...mudanca });
const nomes = (filtro: string, busca = '') =>
  filtrarUnidades(TODAS, filtro, busca).map(({ unidade }) => formatarUnidade(unidade.unidade));

it('sugere o ramal pelo bloco e pelo número', () => {
  expect(sugerirRamal({ bloco: 'B', apartamento: '304' })).toBe('2304');
  expect(sugerirRamal({ casa: '03' })).toBe('4003');
  expect(sugerirRamal({ bloco: 'D', apartamento: '101' })).toBe('');
});

it('ordena por bloco e número, com as casas no fim', () => {
  const novas = [CASA_03, B_306, moradia({ bloco: 'A', apartamento: '1001' }, []), A_104, A_102];
  expect(ordenarUnidades(novas).map(({ unidade }) => formatarUnidade(unidade))).toEqual([
    'A — 102',
    'A — 104',
    'A — 1001',
    'B — 306',
    'Casa 03',
  ]);
});

it('resume os totais no singular e no plural', () => {
  expect(resumirUnidades(TODAS)).toBe('4 unidades em 2 blocos e 1 casa');
  expect(resumirUnidades([A_102])).toBe('1 unidade em 1 bloco');
  expect(resumirUnidades([])).toBe('Nenhuma unidade cadastrada');
  expect([1, 2, 4].map(descreverMoradores)).toEqual(['Mora só', 'e mais 1 morador', 'e mais 3 moradores']);
});

it('filtra por bloco, casas, morador, unidade e placa', () => {
  expect(nomes('A')).toEqual(['A — 102', 'A — 104']);
  expect(nomes(FILTRO_DE_CASAS)).toEqual(['Casa 03']);
  expect(nomes(FILTRO_DE_TODAS, 'barros')).toEqual(['A — 102', 'B — 306']);
  expect(nomes(FILTRO_DE_TODAS, 'b 306')).toEqual(['B — 306']);
  expect(nomes(FILTRO_DE_TODAS, 'casa 3')).toEqual(['Casa 03']);
  expect(nomes(FILTRO_DE_TODAS, 'rtb-5c20')).toEqual(['A — 102']);
  expect(nomes(FILTRO_DE_TODAS, '—')).toEqual([]);
  expect(nomes('A', 'vera')).toEqual([]);
});

it('explica por que a unidade apareceu na busca', () => {
  const [celia, julio] = filtrarUnidades(TODAS, FILTRO_DE_TODAS, 'barros');
  expect(celia).toMatchObject({ titularCombina: true, morador: null });
  expect(julio).toMatchObject({ titularCombina: false, morador: 'Vera Barros', outrosMoradores: 1 });
  expect(filtrarUnidades(TODAS, FILTRO_DE_TODAS, 'RTB5C20')[0]?.veiculo).toBe('RTB5C20, Fiat Argo branco');
});

it('destaca o começo da palavra sem ligar para acentos', () => {
  expect(destacarNome('Célia Barros', 'celia bar').filter(({ destacado }) => destacado).map(({ texto }) => texto)).toEqual([
    'Célia',
    'Bar',
  ]);
});

it('exige bloco, número e ramal', () => {
  expect(validarUnidade(UNIDADE_VAZIA, TODAS)).toEqual({
    bloco: 'Escolha o bloco.',
    numero: 'Digite o número do apartamento.',
  });
  expect(validarUnidade(formulario({ bloco: 'D' }), TODAS)).toEqual({ ramal: 'Digite o ramal do interfone.' });
  expect(validarUnidade(formulario({ tipo: 'CASA', numero: '0' }), TODAS).numero).toBe('Digite o número da casa.');
});

it('recusa unidade e ramal repetidos', () => {
  expect(validarUnidade(formulario({ numero: '0104' }), TODAS)).toEqual({
    numero: 'A — 104 já existe. Abra o cartão para cadastrar o titular.',
  });
  expect(validarUnidade(formulario({ tipo: 'CASA', numero: '3' }), TODAS).numero).toBe(
    'Casa 03 já existe. Abra o cartão para ver quem mora lá.',
  );
  expect(validarUnidade(formulario({ ramal: '2306' }), TODAS)).toEqual({ ramal: 'O ramal 2306 já é da B — 306.' });
});

it('confere o titular e o telefone só quando preenchidos', () => {
  expect(validarUnidade(formulario({}), TODAS)).toEqual({});
  expect(validarUnidade(formulario({ titular: 'Beatriz' }), TODAS)).toEqual({ titular: 'Digite o nome completo.' });
  expect(validarUnidade(formulario({ telefone: '9881' }), TODAS)).toEqual({
    titular: 'Digite o nome do titular.',
    telefone: 'Confira o DDD e o número.',
  });
});

it('monta o cadastro pronto para enviar', () => {
  expect(
    prepararUnidade(formulario({ vagas: '109, 110', titular: ' beatriz  amorim ', telefone: '11988124470' }), TODAS),
  ).toEqual({
    unidade: { bloco: 'A', apartamento: '107' },
    ramal: '1107',
    vagas: ['109', '110'],
    titular: { nome: 'Beatriz Amorim', telefone: '(11) 98812-4470' },
  });
  expect(prepararUnidade(formulario({ tipo: 'CASA', numero: '13' }), TODAS)).toMatchObject({
    unidade: { casa: '13' },
    ramal: '4013',
    titular: null,
  });
  expect(prepararUnidade(formulario({ numero: '102' }), TODAS)).toBeNull();
});

it('separa as vagas digitadas de jeitos diferentes', () => {
  expect(separarVagas('47 e 48')).toEqual(['47', '48']);
  expect(separarVagas('47 48; 47')).toEqual(['47', '48']);
  expect(separarVagas('Na garagem da casa')).toEqual(['Na garagem da casa']);
  expect(separarVagas('  ')).toEqual([]);
});
