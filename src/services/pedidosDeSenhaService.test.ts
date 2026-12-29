import { beforeEach, expect, it, vi } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';

async function montar() {
  vi.resetModules();
  const { REGISTROS_DA_SESSAO: sessao } = await import('@/mocks/registros');
  const { abrirNosDadosDeExemplo } = await import('./autenticacaoService');
  const { buscarResumoDaPortaria } = await import('./portariaService');
  const { pedirNovaSenha } = await import('./pedidosDeSenhaService');
  const usuarios = await import('./usuariosService');
  const achar = (idProcurado: string) => {
    const encontrado = sessao.usuarios.find(({ id }) => id === idProcurado);
    if (!encontrado) throw new Error(`Falta ${idProcurado}`);
    return encontrado;
  };
  const helena = achar(IDS_FICTICIOS.helena);
  const pedidos = async () => (await usuarios.buscarUsuarios(helena)).pedidosDeSenha;
  return { sessao, abrirNosDadosDeExemplo, buscarResumoDaPortaria, pedirNovaSenha, usuarios, achar, helena, pedidos };
}

let c: Awaited<ReturnType<typeof montar>>;

beforeEach(async () => {
  c = await montar();
});

it('leva o pedido ao síndico, e só a ele', async () => {
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  const pedido = { idUsuario: IDS_FICTICIOS.joana, nome: 'Joana Melo', cargo: 'Porteira', em: '2026-12-26T14:32' };
  expect(await c.pedidos()).toEqual([pedido]);
  expect((await c.buscarResumoDaPortaria(IDS_FICTICIOS.helena)).pedidosDeSenha).toEqual([pedido]);
  expect((await c.buscarResumoDaPortaria(IDS_FICTICIOS.marcos)).pedidosDeSenha).toEqual([]);
});

it('responde igual para quem não existe ou está desativado, sem criar pedido', async () => {
  await expect(c.pedirNovaSenha({ usuario: 'ninguem' })).resolves.toBeUndefined();
  await expect(c.pedirNovaSenha({ usuario: 'otto.lins' })).resolves.toBeUndefined();
  expect(await c.pedidos()).toEqual([]);
});

it('guarda um pedido só por pessoa e não mexe na senha atual', async () => {
  const { senha } = c.achar(IDS_FICTICIOS.joana);
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  expect(await c.pedidos()).toHaveLength(1);
  expect(c.achar(IDS_FICTICIOS.joana)).toMatchObject({ senha, senhaProvisoria: false });
});

it('encerra só o pedido da pessoa quando a senha é gerada', async () => {
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  await c.pedirNovaSenha({ usuario: 'antonio.farias' });
  await c.usuarios.gerarNovaSenha(IDS_FICTICIOS.joana, c.helena);
  expect((await c.pedidos()).map(({ nome }) => nome)).toEqual(['Antônio Farias']);
});

it('encerra o pedido quando a pessoa lembra a senha e entra, ou é desativada', async () => {
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  c.abrirNosDadosDeExemplo(c.achar(IDS_FICTICIOS.joana));
  expect(await c.pedidos()).toEqual([]);

  await c.pedirNovaSenha({ usuario: 'antonio.farias' });
  await c.usuarios.desativarUsuario(IDS_FICTICIOS.antonio, c.helena);
  expect(await c.pedidos()).toEqual([]);
});

it('dispensa o pedido sem trocar a senha, só pelo síndico, e anota quem dispensou', async () => {
  const { senha } = c.achar(IDS_FICTICIOS.joana);
  await c.pedirNovaSenha({ usuario: 'joana.melo' });
  await expect(c.usuarios.dispensarPedidoDeSenha(IDS_FICTICIOS.joana, c.achar(IDS_FICTICIOS.marcos))).rejects.toThrow('síndico');
  expect(await c.pedidos()).toHaveLength(1);

  await c.usuarios.dispensarPedidoDeSenha(IDS_FICTICIOS.joana, c.helena);
  expect(await c.pedidos()).toEqual([]);
  expect(c.achar(IDS_FICTICIOS.joana).senha).toBe(senha);
  expect(c.sessao.acoesEmUsuarios.at(-1)).toMatchObject({
    acao: 'Dispensou o pedido de senha de',
    alvo: 'Joana Melo',
    por: 'Helena Prado',
  });
});
