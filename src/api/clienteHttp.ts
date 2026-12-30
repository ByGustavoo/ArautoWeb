import type { ErrorResponseDTO } from '@/types/dto/erro';
import { ErroApi } from './ErroApi';

const BASE = '/ArautoAPI/v1';
const TEMPO_LIMITE_MS = 15_000;

interface OpcoesDaRequisicao {
  automatica?: boolean;
}

function lerTokenCsrf(): string {
  const cookie = document.cookie.split('; ').find((parte) => parte.startsWith('XSRF-TOKEN='));
  return cookie?.slice('XSRF-TOKEN='.length) ?? '';
}

function montarCabecalhos(metodo: string, temCorpo: boolean, automatica: boolean): Record<string, string> {
  return {
    Accept: 'application/json',
    ...(metodo === 'GET' ? {} : { 'X-XSRF-TOKEN': lerTokenCsrf() }),
    ...(temCorpo ? { 'Content-Type': 'application/json' } : {}),
    ...(automatica ? { 'X-Atualizacao-Automatica': 'true' } : {}),
  };
}

async function interpretarErro(resposta: Response): Promise<ErroApi> {
  const erro = (await resposta.json().catch(() => ({}))) as Partial<ErrorResponseDTO>;
  const mensagem = erro.detail ?? 'O servidor não conseguiu responder!';
  return new ErroApi(mensagem.replace(/!$/, '.'), resposta.status, Number(resposta.headers.get('Retry-After')) || null);
}

async function requisitar<T>(
  metodo: string,
  caminho: string,
  corpo?: unknown,
  { automatica = false }: OpcoesDaRequisicao = {},
): Promise<T> {
  const temCorpo = corpo !== undefined;
  const resposta = await fetch(`${BASE}${caminho}`, {
    method: metodo,
    signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    headers: montarCabecalhos(metodo, temCorpo, automatica),
    ...(temCorpo ? { body: JSON.stringify(corpo) } : {}),
  });

  if (!resposta.ok) throw await interpretarErro(resposta);
  return (resposta.status === 204 ? null : await resposta.json()) as T;
}

export const clienteHttp = {
  get: <T>(caminho: string, opcoes?: OpcoesDaRequisicao) => requisitar<T>('GET', caminho, undefined, opcoes),
  post: <T>(caminho: string, corpo?: unknown) => requisitar<T>('POST', caminho, corpo),
  delete: <T>(caminho: string) => requisitar<T>('DELETE', caminho),
};
