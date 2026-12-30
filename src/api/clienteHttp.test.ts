import { beforeEach, expect, it, vi } from 'vitest';
import { ErroApi } from './ErroApi';
import { clienteHttp } from './clienteHttp';

const fetchFalso = vi.fn<typeof fetch>();
const responder = (status: number, corpo?: unknown, headers?: Record<string, string>) =>
  fetchFalso.mockResolvedValueOnce(new Response(corpo ? JSON.stringify(corpo) : null, { status, headers }));

beforeEach(() => {
  fetchFalso.mockReset();
  vi.stubGlobal('fetch', fetchFalso);
  vi.stubGlobal('document', { cookie: 'tema=dark; XSRF-TOKEN=abc-123' });
  return () => vi.unstubAllGlobals();
});

it('envia o corpo com o token que protege o envio', async () => {
  responder(201, { id: 1 });
  expect(await clienteHttp.post('/recados', { texto: 'Oi' })).toEqual({ id: 1 });
  const [endereco, opcoes] = fetchFalso.mock.calls[0] ?? [];
  expect(endereco).toBe('/ArautoAPI/v1/recados');
  expect(opcoes).toMatchObject({ method: 'POST', headers: { 'X-XSRF-TOKEN': 'abc-123' }, body: '{"texto":"Oi"}' });
});

it('mostra o motivo da recusa e quanto falta esperar', async () => {
  responder(429, { detail: 'Muitas tentativas!' }, { 'Retry-After': '297' });
  const erro = await clienteHttp.get('/recados').catch((falha: unknown) => falha);
  expect(erro).toBeInstanceOf(ErroApi);
  expect(erro).toMatchObject({ status: 429, message: 'Muitas tentativas.', esperaEmSegundos: 297 });
});

it('devolve vazio quando não há conteúdo', async () => {
  responder(204);
  expect(await clienteHttp.delete('/recados/1')).toBeNull();
});
