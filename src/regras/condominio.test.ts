import { expect, it } from 'vitest';
import { descreverNomeAtual, limparNomeDoCondominio, validarNomeDoCondominio } from './condominio';

it('exige um nome de 3 a 60 letras, sem contar os espaços que sobram', () => {
  expect(validarNomeDoCondominio('   ')).toBe('Informe o nome.');
  expect(validarNomeDoCondominio(' ab ')).toBe('Use pelo menos 3 letras.');
  expect(validarNomeDoCondominio('Sol')).toBeNull();
  expect(validarNomeDoCondominio('a'.repeat(60))).toBeNull();
  expect(validarNomeDoCondominio('a'.repeat(61))).toBe('Use até 60 letras.');
});

it('tira só os espaços que sobram', () => {
  expect(limparNomeDoCondominio('  Edifício   3 Irmãos e Cia. ')).toBe('Edifício 3 Irmãos e Cia.');
});

it('diz quem cadastrou ou mudou o nome', () => {
  const condominio = { nome: 'Sol', cadastro: { por: 'Helena Prado', em: '2026-03-02T08:55' }, mudanca: null };
  const agora = '2026-12-26T14:32';
  expect(descreverNomeAtual(condominio, agora)).toBe('Cadastrado por Helena Prado em 02/03/2026');
  expect(descreverNomeAtual({ ...condominio, mudanca: { por: 'Helena Prado', em: agora } }, agora)).toBe(
    'Mudado por Helena Prado hoje às 14:32',
  );
});
