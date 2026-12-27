import { describe, expect, it } from 'vitest';
import { normalizarLogin, validarLogin } from './validacaoLogin';

describe('validarLogin', () => {
  it('aponta cada campo vazio, inclusive só com espaços', () => {
    expect(validarLogin({ usuario: '', senha: '' })).toEqual({
      usuario: 'Digite o seu usuário.',
      senha: 'Digite a sua senha.',
    });
    expect(validarLogin({ usuario: '   ', senha: 'abc' })).toEqual({ usuario: 'Digite o seu usuário.' });
    expect(validarLogin({ usuario: 'marcos.ribeiro', senha: '  ' })).toEqual({ senha: 'Digite a sua senha.' });
  });

  it('não aponta nada quando os dois estão preenchidos', () => {
    expect(validarLogin({ usuario: 'marcos.ribeiro', senha: 'abc' })).toEqual({});
  });
});

describe('normalizarLogin', () => {
  it('ignora espaços nas pontas e maiúsculas do usuário, sem mexer na senha', () => {
    expect(normalizarLogin({ usuario: ' Marcos.Ribeiro ', senha: ' Abc ' })).toEqual({
      usuario: 'marcos.ribeiro',
      senha: ' Abc ',
    });
  });
});
