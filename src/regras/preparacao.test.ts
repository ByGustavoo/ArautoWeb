import { expect, it } from 'vitest';
import { conferirPreparacao, montarPreparacao, validarNomes } from './preparacao';

const DADOS = {
  condominio: 'Residencial Jardim das Acácias',
  sindicos: ['Helena Prado'],
  porteiros: ['Marcos Ribeiro', 'Joana Melo'],
};

it('pede pelo menos um nome e ignora os campos que ficaram vazios', () => {
  expect(validarNomes(['', ' '], [])).toEqual(['Informe o nome completo.', null]);
  expect(validarNomes(['Marcos Ribeiro', ''], [])).toEqual([null, null]);
  expect(validarNomes(['', 'Marcos'], [])).toEqual([null, 'Informe também o sobrenome.']);
});

it('não aceita o mesmo nome duas vezes, nem o de um síndico entre os porteiros', () => {
  expect(validarNomes(['Joana Melo', 'joana  melo'.replace('  ', ' ')], [])).toEqual([null, 'Este nome já foi colocado.']);
  expect(validarNomes(['Helena Prado'], ['helena prado', ''])).toEqual(['Este nome já foi colocado.']);
});

it('recusa número e sinal no nome das pessoas, mas não no do condomínio', () => {
  expect(validarNomes(['5s4ee54456re Prado', 'Marcos Ribeiro'], [])).toEqual(['Use só letras no nome.', null]);
  expect(conferirPreparacao({ ...DADOS, porteiros: ['Marcos R1beiro'] })).toBe('Use só letras no nome.');
  expect(conferirPreparacao({ ...DADOS, condominio: 'Residencial 21 de Abril' })).toBeNull();
});

it('arruma os nomes antes de guardar', () => {
  expect(montarPreparacao({ condominio: '  vila   Nova ', sindicos: [' helena prado ', ''], porteiros: ['', 'JOSÉ DA SILVA'] })).toEqual({
    condominio: 'Vila Nova',
    sindicos: ['Helena Prado'],
    porteiros: ['José da Silva'],
  });
});

it('confere tudo antes de guardar', () => {
  expect(conferirPreparacao(DADOS)).toBeNull();
  expect(conferirPreparacao({ ...DADOS, condominio: ' ' })).toBe('Informe o nome.');
  expect(conferirPreparacao({ ...DADOS, sindicos: [] })).toBe('Informe pelo menos um síndico.');
  expect(conferirPreparacao({ ...DADOS, porteiros: [] })).toBe('Informe pelo menos um porteiro.');
  expect(conferirPreparacao({ ...DADOS, porteiros: ['Helena Prado'] })).toBe('Este nome já foi colocado.');
});
