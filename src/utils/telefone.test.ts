import { expect, it } from 'vitest';
import { formatarTelefone, telefoneValido } from './telefone';

it('formata o que foi digitado', () => {
  expect(formatarTelefone('11')).toBe('11');
  expect(formatarTelefone('119')).toBe('(11) 9');
  expect(formatarTelefone('1132145566')).toBe('(11) 3214-5566');
  expect(formatarTelefone('11988124470')).toBe('(11) 98812-4470');
  expect(formatarTelefone('(11) 98812-44709')).toBe('(11) 98812-4470');
});

it('aceita celular e fixo com DDD', () => {
  expect(telefoneValido('(11) 98812-4470')).toBe(true);
  expect(telefoneValido('(11) 3214-5566')).toBe(true);
  expect(telefoneValido('98812-4470')).toBe(false);
  expect(telefoneValido('(01) 98812-4470')).toBe(false);
  expect(telefoneValido('')).toBe(false);
});
