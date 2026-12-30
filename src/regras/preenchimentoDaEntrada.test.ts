import { describe, expect, it } from 'vitest';
import { buscarPessoaAutorizada, reconhecerPessoa } from '@/services/consultaService';
import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import {
  ENTRADA_VAZIA,
  autorizacaoEmUso,
  dicaDaUnidade,
  escolherUnidade,
  oQueDizerNoInterfone,
  passoDepoisDeQuemE,
  preencherComPessoa,
  resumirHistorico,
} from './preenchimentoDaEntrada';

const AGORA = '2026-12-26T14:32';
const B304 = { bloco: 'B', apartamento: '304' };
const A306 = { bloco: 'A', apartamento: '306' };

async function achar(nome: string): Promise<PessoaConsultadaResponseDTO> {
  const pessoa = await reconhecerPessoa(nome);
  if (!pessoa) throw new Error(`${nome} não está nos dados fictícios`);
  return pessoa;
}

describe('preencher com quem já veio', () => {
  it('traz os dados e a última unidade, sem marcar quem liberou', async () => {
    const estado = preencherComPessoa(ENTRADA_VAZIA, await achar('marina teles'));
    expect(estado.formulario).toMatchObject({ placa: 'LQE7A04', unidade: B304 });
    expect(estado.escolha.escolhido).toBeNull();
  });

  it('tira o que preencheu quando o nome muda, e mantém o que foi digitado', async () => {
    const marina = await achar('Marina Teles');
    const preenchido = preencherComPessoa(ENTRADA_VAZIA, marina);
    expect(preencherComPessoa(preenchido, null).formulario).toMatchObject({ placa: '', unidade: null });

    const digitado = { ...preenchido, formulario: { ...preenchido.formulario, placa: 'ABC1D23' } };
    expect(preencherComPessoa(digitado, null).formulario.placa).toBe('ABC1D23');
    expect(preencherComPessoa(digitado, marina)).toBe(digitado);
  });
});

describe('autorização', () => {
  it('já marca quem pediu, e desmarca ao trocar de unidade', async () => {
    const patricia = await buscarPessoaAutorizada(1);
    const estado = preencherComPessoa(ENTRADA_VAZIA, patricia);
    expect(estado.escolha.escolhido).toBe('Regina Vasques');
    expect(autorizacaoEmUso(estado)?.id).toBe(1);

    const outra = escolherUnidade(estado, A306);
    expect(outra.escolha.escolhido).toBeNull();
    expect(autorizacaoEmUso(outra)).toBeNull();
  });

  it('não vale para a próxima pessoa', async () => {
    const estado = preencherComPessoa(ENTRADA_VAZIA, await buscarPessoaAutorizada(1));
    expect(preencherComPessoa(estado, null).escolha.escolhido).toBeNull();
    expect(await buscarPessoaAutorizada(999)).toBeNull();
  });
});

describe('passo depois de Quem é?', () => {
  it('pergunta para onde vai, mesmo quando a última unidade já vem marcada', async () => {
    const marina = preencherComPessoa(ENTRADA_VAZIA, await achar('Marina Teles'));
    expect(passoDepoisDeQuemE(ENTRADA_VAZIA, null)).toBe(1);
    expect(passoDepoisDeQuemE(marina, null)).toBe(1);
  });

  it('pula a pergunta de quem tem autorização e de quem já respondeu', async () => {
    const patricia = preencherComPessoa(ENTRADA_VAZIA, await buscarPessoaAutorizada(1));
    const marina = preencherComPessoa(ENTRADA_VAZIA, await achar('Marina Teles'));
    expect(passoDepoisDeQuemE(patricia, null)).toBe(2);
    expect(passoDepoisDeQuemE(marina, 'b-304')).toBe(2);
    expect(passoDepoisDeQuemE(marina, 'a-306')).toBe(1);
  });
});

it('explica por que uma unidade já vem marcada', async () => {
  const marina = preencherComPessoa(ENTRADA_VAZIA, await achar('Marina Teles'));
  const patricia = preencherComPessoa(ENTRADA_VAZIA, await buscarPessoaAutorizada(1));
  expect(dicaDaUnidade(ENTRADA_VAZIA)).toBeNull();
  expect(dicaDaUnidade(marina)).toBe('Da última vez foi para a B — 304. Toque nela ou escolha outra');
  expect(dicaDaUnidade(escolherUnidade(marina, A306))).toBe('Toque na A — 306 para confirmar ou escolha outra');
  expect(dicaDaUnidade(escolherUnidade(patricia, A306))).toBe(
    'Tem autorização para a C — 201. Toque nela ou escolha outra',
  );
});

it('escreve o que dizer no interfone', () => {
  expect(oQueDizerNoInterfone('VISITANTE', 'iFood')).toBe('está no portão. Pode entrar?');
  expect(oQueDizerNoInterfone('ENTREGADOR', 'Correios')).toBe('veio entregar pelos Correios. Pode entrar?');
  expect(oQueDizerNoInterfone('ENTREGADOR', 'Jadlog')).toBe('veio entregar por Jadlog. Pode entrar?');
  expect(oQueDizerNoInterfone('ENTREGADOR', ' ')).toBe('veio fazer uma entrega. Pode entrar?');
});

it('resume o histórico como na tela aprovada', async () => {
  const [marina, fabricio, telles] = await Promise.all(['Marina Teles', 'Fabrício Nunes', 'Marina Telles'].map(achar));
  if (!marina || !fabricio || !telles) throw new Error('faltou alguém');
  expect(resumirHistorico(marina, AGORA)).toBe('Veio 7 vezes. A última foi em 19/12, para a B\u00a0—\u00a0304.');
  expect(resumirHistorico(fabricio, AGORA)).toBe(
    'Veio 5 vezes pelo Mercado Livre. A última foi em 22/12, para a C\u00a0—\u00a0105.',
  );
  expect(resumirHistorico(telles, AGORA)).toBe('Veio 1 vez, em 08/11, para a A\u00a0—\u00a0503.');
});
