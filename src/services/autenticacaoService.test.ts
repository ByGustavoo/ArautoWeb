import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErroCredenciais, autenticar } from './autenticacaoService';

async function entrarCom(usuario: string, senha: string) {
  const resposta = autenticar({ usuario, senha }).catch((erro: unknown) => erro);
  await vi.runAllTimersAsync();
  return resposta;
}

describe('autenticar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    return () => vi.useRealTimers();
  });

  it('devolve o perfil cadastrado do usuário', async () => {
    expect(await entrarCom('marcos.ribeiro', 'guarita123')).toMatchObject({
      usuario: { nome: 'Marcos Ribeiro', perfil: 'PORTEIRO' },
      senhaProvisoria: false,
    });
    expect(await entrarCom('helena.prado', 'guarita123')).toMatchObject({
      usuario: { nome: 'Helena Prado', perfil: 'SINDICO' },
      senhaProvisoria: false,
    });
  });

  it('dá o mesmo erro para senha errada, usuário inexistente e usuário desativado', async () => {
    const erros = [
      await entrarCom('marcos.ribeiro', 'outra'),
      await entrarCom('ninguem', 'guarita123'),
      await entrarCom('otto.lins', 'guarita123'),
    ];

    for (const erro of erros) {
      expect(erro).toBeInstanceOf(ErroCredenciais);
      expect((erro as Error).message).toBe('Usuário ou senha incorretos.');
    }
  });
});
