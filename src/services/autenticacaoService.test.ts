import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErroApi } from '@/api/ErroApi';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { autenticar, buscarSessao, criarSenha, encerrarSessao, retomarSessao } from './autenticacaoService';

const MARCOS = {
  id: IDS_FICTICIOS.marcos,
  nome: 'Marcos Ribeiro',
  usuario: 'marcos.ribeiro',
  perfil: 'PORTEIRO',
  cargo: 'Porteiro',
  turno: '06h às 18h',
} as const;
const BRUNO = { ...MARCOS, id: 'bruno', nome: 'Bruno Teles', usuario: 'bruno.teles', turno: null };

const fetchFalso = vi.fn<typeof fetch>();
const responder = (status: number, corpo?: unknown) =>
  fetchFalso.mockResolvedValueOnce(new Response(corpo ? JSON.stringify(corpo) : null, { status }));
const achar = (id: string) => REGISTROS_DA_SESSAO.usuarios.find((usuario) => usuario.id === id);

beforeEach(() => {
  fetchFalso.mockReset();
  vi.stubGlobal('fetch', fetchFalso);
  vi.stubGlobal('document', { cookie: 'tema=dark; XSRF-TOKEN=abc-123' });
  return () => vi.unstubAllGlobals();
});

describe('autenticar', () => {
  it('envia o usuário e a senha com o token que protege o envio', async () => {
    responder(201, { usuario: MARCOS, senhaProvisoria: false });
    expect(await autenticar({ usuario: 'marcos.ribeiro', senha: 'segredo' })).toMatchObject({ senhaProvisoria: false });

    const [endereco, opcoes] = fetchFalso.mock.calls[0] ?? [];
    expect(endereco).toBe('/ArautoAPI/v1/sessao');
    expect(opcoes).toMatchObject({
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': 'abc-123' },
      body: JSON.stringify({ usuario: 'marcos.ribeiro', senha: 'segredo' }),
    });
  });

  it.each([
    [401, 'Usuário ou senha incorretos!', 'Usuário ou senha incorretos.'],
    [429, 'Muitas tentativas. Tente de novo em 5 minutos!', 'Muitas tentativas. Tente de novo em 5 minutos.'],
  ])('mostra o motivo quando a resposta é %i', async (status, detail, mensagem) => {
    responder(status, { detail });
    const erro = await autenticar({ usuario: 'marcos.ribeiro', senha: 'outra' }).catch((falha: unknown) => falha);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status, message: mensagem });
  });

  it('informa quantos segundos faltam quando o usuário está bloqueado', async () => {
    const corpo = JSON.stringify({ detail: 'Muitas tentativas. Tente de novo em 5 minutos!' });
    fetchFalso.mockResolvedValueOnce(new Response(corpo, { status: 429, headers: { 'Retry-After': '297' } }));
    await expect(autenticar({ usuario: 'marcos.ribeiro', senha: 'outra' })).rejects.toMatchObject({ esperaEmSegundos: 297 });

    responder(401, { detail: 'Usuário ou senha incorretos!' });
    await expect(autenticar({ usuario: 'marcos.ribeiro', senha: 'outra' })).rejects.toMatchObject({ esperaEmSegundos: null });
  });

  it('não abre os dados de exemplo enquanto a senha é provisória', async () => {
    responder(201, { usuario: BRUNO, senhaProvisoria: true });
    await autenticar({ usuario: 'bruno.teles', senha: 'provisória' });
    expect(achar('bruno')).toBeUndefined();
  });
});

it('cria a senha, anota no registro e inclui quem só existe no servidor', async () => {
  responder(201, { usuario: BRUNO, senhaProvisoria: false });
  const dados = { usuario: 'bruno.teles', senhaProvisoria: 'provisória', novaSenha: 'jardim florido' };
  expect(await criarSenha(dados)).toEqual(BRUNO);
  expect(achar('bruno')).toMatchObject({ nome: 'Bruno Teles', ativo: true });
  expect(REGISTROS_DA_SESSAO.acoesEmUsuarios.at(-1)).toMatchObject({ acao: 'Criou a própria senha', por: 'Bruno Teles' });
});

it('retoma a sessão aberta e não inventa uma quando não há', async () => {
  responder(200, MARCOS);
  expect(await retomarSessao()).toEqual(MARCOS);
  responder(204);
  expect(await retomarSessao()).toBeNull();
});

it('avisa a API quando a conferência é automática', async () => {
  responder(200, MARCOS);
  await buscarSessao(true);
  responder(200, MARCOS);
  await buscarSessao(false);
  const [automatica, deUso] = fetchFalso.mock.calls.map(([, opcoes]) => opcoes?.headers);
  expect(automatica).toHaveProperty('X-Atualizacao-Automatica', 'true');
  expect(deUso).not.toHaveProperty('X-Atualizacao-Automatica');
});

it('encerra a sessão no servidor', async () => {
  responder(204);
  await encerrarSessao();
  expect(fetchFalso.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
});
