import { expect, it } from 'vitest';
import { LimiteDeErro } from './LimiteDeErro';

const quebrada = { falhou: true, tentativas: 2, visita: 'a' };

it('mantém o aviso enquanto a pessoa continua na mesma visita', () => {
  expect(LimiteDeErro.getDerivedStateFromProps({ visita: 'a' }, quebrada)).toBeNull();
});

it('volta ao normal quando a pessoa abre outra tela ou clica de novo na mesma', () => {
  expect(LimiteDeErro.getDerivedStateFromProps({ visita: 'b' }, quebrada)).toEqual({
    falhou: false,
    tentativas: 0,
    visita: 'b',
  });
});
