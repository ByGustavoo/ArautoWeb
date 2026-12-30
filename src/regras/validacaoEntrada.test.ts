import { expect, it } from 'vitest';
import { pessoaEscolhida } from './escolhaDePessoa';
import { validarCadastro, validarQuemLiberou } from './validacaoEntrada';

const completo = { nome: 'Leandro Pires', placa: '', documento: '', unidade: { bloco: 'B', apartamento: '304' } };

it('exige nome e unidade, e deixa placa e documento em branco', () => {
  expect(validarCadastro(completo)).toEqual({});
  expect(validarCadastro({ ...completo, nome: '   ', unidade: null })).toEqual({
    nome: 'Digite o nome.',
    unidade: 'Escolha a unidade.',
  });
});

it('confere o formato da placa e do documento só quando preenchidos', () => {
  expect(validarCadastro({ ...completo, placa: 'AB-12' })).toEqual({ placa: 'Use ABC-1234 ou ABC1D23.' });
  expect(validarCadastro({ ...completo, documento: '12a' })).toEqual({ documento: 'Confira o número.' });
  expect(validarCadastro({ ...completo, placa: 'abc1d23', documento: '38.214.907-X' })).toEqual({});
  expect(validarCadastro({ ...completo, documento: '529.982.247-25' })).toEqual({});
  expect(validarCadastro({ ...completo, documento: 'RG 38.214.907-2' })).toEqual({});
});

it('só registra a entrada com o nome de quem liberou', () => {
  const nada = { escolhido: null, outraPessoa: false, nomeDaOutra: '' };
  expect(validarQuemLiberou(nada)).toBe('Marque quem deixou entrar.');
  expect(validarQuemLiberou({ ...nada, outraPessoa: true, nomeDaOutra: '  ' })).toBe('Digite o nome de quem deixou entrar.');
  expect(pessoaEscolhida({ escolhido: 'Renata Dias', outraPessoa: false, nomeDaOutra: 'Ana' })).toBe('Renata Dias');
  expect(pessoaEscolhida({ escolhido: 'Renata Dias', outraPessoa: true, nomeDaOutra: ' Ana ' })).toBe('Ana');
});
