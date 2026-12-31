import { expect, it } from 'vitest';
import { escreverAvisoDeBloqueio } from './avisoDeBloqueio';

const bloqueio = { nome: 'Edson Falcão', placa: 'GHT-5031', bloqueadoPor: 'Helena Prado, síndica' };
const tentativa = { bloqueio, nome: 'Edson Falcão', tentativas: 1, em: '2026-12-26T11:36' };

it('diz quem tentou entrar, a que horas e quem avisar', () => {
  expect(escreverAvisoDeBloqueio(tentativa)).toBe(
    'Edson Falcão tem bloqueio e tentou entrar às 11:36. Se voltar, avise a síndica.',
  );
});

it('conta as tentativas e mostra a hora da última', () => {
  expect(escreverAvisoDeBloqueio({ ...tentativa, tentativas: 2, em: '2026-12-26T14:32' })).toBe(
    'Edson Falcão tem bloqueio e tentou entrar 2 vezes, a última às 14:32. Se voltar, avise a síndica.',
  );
});

it('fala do veículo quando só a placa é a bloqueada', () => {
  const frase = 'O veículo GHT-5031 tem bloqueio e tentou entrar às 11:36. Se voltar, avise a síndica.';
  expect(escreverAvisoDeBloqueio({ ...tentativa, nome: 'Caio Prates' })).toBe(frase);
  expect(escreverAvisoDeBloqueio({ ...tentativa, bloqueio: { ...bloqueio, nome: null }, nome: 'Pessoa não identificada' })).toBe(frase);
});

it('avisa quem bloqueou conforme o cargo', () => {
  const avisar = (bloqueadoPor: string) => escreverAvisoDeBloqueio({ ...tentativa, bloqueio: { ...bloqueio, bloqueadoPor } });
  expect(avisar('Otto Lins, síndico')).toMatch(/avise o síndico\.$/);
  expect(avisar('Otto Lins')).toMatch(/avise Otto Lins\.$/);
});
