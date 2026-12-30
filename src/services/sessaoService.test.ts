import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CHAVE_DE_QUEM_ENTROU, CHAVE_DO_CADASTRO } from '@/constants/aplicacao';

const DADOS = {
  condominio: 'Residencial Vila Nova',
  sindicos: ['Paulo Serra'],
  porteiros: ['Cláudia Nunes', 'Sérgio Pontes'],
};
const AGORA = '2026-12-26T14:32';

function criarArmazenamento() {
  const valores = new Map<string, string>();
  return {
    getItem: (chave: string) => valores.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void valores.set(chave, valor),
    removeItem: (chave: string) => void valores.delete(chave),
  };
}

let localStorage: ReturnType<typeof criarArmazenamento>;
let sessionStorage: ReturnType<typeof criarArmazenamento>;

async function abrirPagina() {
  vi.resetModules();
  const { REGISTROS_DA_SESSAO: registros } = await import('@/mocks/registros');
  const sessao = await import('./sessaoService');
  const { passarTurno } = await import('./passagemDeTurnoService');
  const { criarUsuario } = await import('./usuariosService');
  const { mudarNomeDoCondominio } = await import('./condominioService');
  const { registrarRetirada } = await import('./encomendasService');
  const { buscarRegistroDeAcoes } = await import('./registroDeAcoesService');
  const idDe = async (nome: string) =>
    (await sessao.buscarQuemPodeEntrar()).find((pessoa) => pessoa.nome === nome)?.id ?? '';
  const entrar = async (nome: string) => sessao.abrirSessao(await idDe(nome));
  return { registros, ...sessao, passarTurno, criarUsuario, mudarNomeDoCondominio, registrarRetirada, buscarRegistroDeAcoes, idDe, entrar };
}

beforeEach(() => {
  localStorage = criarArmazenamento();
  sessionStorage = criarArmazenamento();
  vi.stubGlobal('window', { localStorage, sessionStorage });
});

afterEach(() => vi.unstubAllGlobals());

it('começa sem preparo e guarda o condomínio e as pessoas uma vez só', async () => {
  const pagina = await abrirPagina();
  expect(await pagina.retomarSessao()).toEqual({ preparado: false, usuario: null });
  await expect(pagina.prepararSistema({ ...DADOS, porteiros: [] })).rejects.toThrow('pelo menos um porteiro');
  expect(localStorage.getItem(CHAVE_DO_CADASTRO)).toBeNull();

  await pagina.prepararSistema(DADOS);
  await expect(pagina.prepararSistema(DADOS)).rejects.toThrow('já foi preparado');
  expect((await pagina.buscarQuemPodeEntrar()).map(({ nome, perfil }) => [nome, perfil])).toEqual([
    ['Paulo Serra', 'SINDICO'],
    ['Cláudia Nunes', 'PORTEIRO'],
    ['Sérgio Pontes', 'PORTEIRO'],
  ]);
  expect(pagina.registros).toMatchObject({ turno: null, condominio: { nome: 'Residencial Vila Nova' } });
});

it('recarregar mantém o cadastro, quem entrou e quem está na portaria', async () => {
  const antes = await abrirPagina();
  await antes.prepararSistema(DADOS);
  await antes.entrar('Cláudia Nunes');

  const recarregada = await abrirPagina();
  expect(await recarregada.retomarSessao()).toMatchObject({ preparado: true, usuario: { nome: 'Cláudia Nunes' } });
  expect(recarregada.registros.turno).toMatchObject({ porteiro: 'Cláudia Nunes', inicio: AGORA });

  recarregada.encerrarSessao();
  expect(sessionStorage.getItem(CHAVE_DE_QUEM_ENTROU)).toBeNull();
  expect(await (await abrirPagina()).retomarSessao()).toEqual({ preparado: true, usuario: null });
});

it('guarda também o que o síndico muda depois', async () => {
  const antes = await abrirPagina();
  await antes.prepararSistema(DADOS);
  const paulo = await antes.entrar('Paulo Serra');
  await antes.criarUsuario({ nome: 'Rosa Martins', perfil: 'PORTEIRO', turno: null }, paulo);
  await antes.mudarNomeDoCondominio({ nome: 'Condomínio Vila Nova' }, paulo);

  const recarregada = await abrirPagina();
  expect(recarregada.registros.condominio.nome).toBe('Condomínio Vila Nova');
  expect(await recarregada.entrar('Rosa Martins')).toMatchObject({ nome: 'Rosa Martins' });
});

it('o porteiro que entra assume a portaria, e o síndico não', async () => {
  const pagina = await abrirPagina();
  await pagina.prepararSistema(DADOS);
  await pagina.entrar('Paulo Serra');
  expect(pagina.registros.turno).toBeNull();

  await pagina.entrar('Cláudia Nunes');
  await pagina.entrar('Cláudia Nunes');
  await pagina.entrar('Paulo Serra');
  await pagina.entrar('Sérgio Pontes');
  expect(pagina.registros.trocasDeTurno).toEqual([
    { de: null, para: 'Cláudia Nunes', por: 'Cláudia Nunes', em: AGORA },
    { de: 'Cláudia Nunes', para: 'Sérgio Pontes', por: 'Sérgio Pontes', em: AGORA },
  ]);
});

it('depois de passar o turno, o que for feito fica no nome de quem assumiu', async () => {
  const pagina = await abrirPagina();
  await pagina.prepararSistema(DADOS);
  const claudia = await pagina.entrar('Cláudia Nunes');
  await pagina.registrarRetirada({ idEncomenda: 4, retiradaPor: 'Pedro Dias' }, claudia.nome);
  await pagina.passarTurno(claudia, await pagina.idDe('Sérgio Pontes'));
  const sergio = await pagina.entrar('Sérgio Pontes');
  await pagina.registrarRetirada({ idEncomenda: 5, retiradaPor: 'Ana Reis' }, sergio.nome);

  const paulo = await pagina.entrar('Paulo Serra');
  const { acoes } = await pagina.buscarRegistroDeAcoes({ inicio: '2026-12-26', fim: '2026-12-26' }, paulo);
  const deAgora = acoes.filter(({ por }) => [claudia.nome, sergio.nome].includes(por));
  expect(deAgora.map(({ por, descricao, alvo }) => `${por}: ${descricao} ${alvo ?? ''}`.trim())).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/^Cláudia Nunes: Entregou .* Pedro Dias$/),
      'Cláudia Nunes: Passou o turno para Sérgio Pontes',
      expect.stringMatching(/^Sérgio Pontes: Entregou .* Ana Reis$/),
    ]),
  );
  expect(deAgora.some(({ descricao }) => descricao.startsWith('Assumiu a portaria no lugar'))).toBe(false);
});

it('pede o preparo de novo se o que estava guardado estragou', async () => {
  for (const estragado of ['{', 'null', '{"condominio":{"nome":""},"usuarios":[]}', '{"condominio":{"nome":"Vila Nova"}}']) {
    localStorage.setItem(CHAVE_DO_CADASTRO, estragado);
    expect(await (await abrirPagina()).retomarSessao()).toEqual({ preparado: false, usuario: null });
  }
});
