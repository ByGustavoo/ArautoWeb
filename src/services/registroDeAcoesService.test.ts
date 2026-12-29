import { expect, it } from 'vitest';
import { USUARIOS_FICTICIOS } from '@/mocks/usuarios';
import { periodoAteHoje } from '@/regras/movimentoNoPeriodo';
import { filtrarAcoes } from '@/regras/registroDeAcoes';
import type { AcaoResponseDTO } from '@/types/dto/registroDeAcoes';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { registrarRetirada } from './encomendasService';
import { anularEntrada, buscarEntradasDoDia } from './entradasService';
import { importarPlanilha, lerPlanilha } from './importacaoService';
import { escreverRecado, reabrirRecado, resolverRecado } from './passagemDeTurnoService';
import { bloquear, cancelarAutorizacao, desbloquear, editarAutorizacao } from './regrasDeAcessoService';
import { buscarRegistroDeAcoes } from './registroDeAcoesService';
import { guardarMorador } from './unidadesService';

const HOJE = '2026-12-26';
const [marcos, , , helena] = USUARIOS_FICTICIOS as unknown as [UsuarioResponseDTO, unknown, unknown, UsuarioResponseDTO];

const buscar = async (dias = 1) => (await buscarRegistroDeAcoes(periodoAteHoje(dias, HOJE), helena)).acoes;
const escrever = ({ por, descricao, alvo }: AcaoResponseDTO) => `${por}: ${descricao} ${alvo ?? ''}`.trim();
const feitasAgora = async () => (await buscar()).filter(({ em }) => em === '2026-12-26T14:32').map(escrever);

it('só abre para o síndico', async () => {
  await expect(buscarRegistroDeAcoes(periodoAteHoje(2, HOJE), marcos)).rejects.toThrow('Só o síndico');
});

it('junta o que as outras telas guardam, da mais nova para a mais antiga e sem repetir', async () => {
  const acoes = await buscar(30);
  expect(acoes.map(escrever)).toEqual(
    expect.arrayContaining([
      'Marcos Ribeiro: Registrou a entrada de Rafael Nogueira',
      'Marcos Ribeiro: Negou a entrada de Edson Falcão',
      'Marcos Ribeiro: Anulou a entrada de Lívia Duarte',
      'Marcos Ribeiro: Registrou 2 caixas para Milena Castro',
      'Marcos Ribeiro: Entregou 1 pacote a Hugo Teles',
      'Helena Prado: Editou a autorização de Elisa Moreira',
      'Helena Prado: Mudou o telefone de Milena Castro',
      'Helena Prado: Bloqueou a placa KZP-4410',
      'Antônio Farias: Deixou um recado para o próximo turno',
      'Antônio Farias: Resolveu o recado de Marcos Ribeiro',
      'Helena Prado: Importou veiculos-dezembro.xlsx',
    ]),
  );
  expect(acoes.map(({ em }) => em)).toEqual(acoes.map(({ em }) => em).sort().reverse());
  expect(new Set(acoes.map(({ id }) => id)).size).toBe(acoes.length);
});

it('conta as mesmas entradas de hoje que a tela Entradas', async () => {
  const { entradas } = await buscarEntradasDoDia(HOJE);
  const registradas = (await buscar()).filter(({ descricao }) => /^(Registrou|Negou) a entrada/.test(descricao));
  expect(registradas).toHaveLength(entradas.length);
});

it('põe a síndica primeiro e mantém quem foi desativado na lista', async () => {
  const { usuarios } = await buscarRegistroDeAcoes(periodoAteHoje(1, HOJE), helena);
  expect(usuarios.map(({ nome }) => nome)).toEqual(['Helena Prado', 'Marcos Ribeiro', 'Joana Melo', 'Antônio Farias', 'Otto Lins']);
  expect(usuarios.at(-1)).toEqual({ nome: 'Otto Lins', cargo: 'Porteiro', ativo: false });
});

it('registra cada ação feita agora, sem perder a anterior', async () => {
  const { entradas } = await buscarEntradasDoDia(HOJE);
  const recente = entradas.find(({ situacao }) => situacao === 'REGISTRADA');
  await anularEntrada(recente?.id ?? 0, helena);
  await registrarRetirada({ idEncomenda: 4, retiradaPor: 'Pedro Dias' }, marcos.nome);
  const bruno = { placa: null, unidade: { bloco: 'A', apartamento: '102' }, quemPediu: 'Célia Barros', validade: { tipo: 'UM_DIA', dia: HOJE } } as const;
  await editarAutorizacao(3, { ...bruno, nome: 'Bruno Carvalho Neto' }, marcos);
  await editarAutorizacao(3, { ...bruno, nome: 'Breno Carvalho' }, marcos);
  await cancelarAutorizacao(3, marcos);
  const { id } = await bloquear({ nome: 'Caio Prates', placa: null, motivo: 'Briga' }, helena);
  await desbloquear({ idBloqueio: id, motivo: null }, helena);
  const recado = await escreverRecado({ texto: 'Teste', categoria: 'OUTRA' }, marcos);
  await resolverRecado(recado.id, helena);
  await reabrirRecado(recado.id, helena);
  await guardarMorador('c-105', { nomeAtual: null, nome: 'Tiago Castro', telefone: null, titular: false } as never, helena);
  const { linhas } = await lerPlanilha({ arquivo: 'moradores-dezembro.xlsx' }, helena);
  await importarPlanilha({ arquivo: 'moradores-dezembro.xlsx', linhas }, helena);

  const agora = await feitasAgora();
  expect(agora).toEqual(
    expect.arrayContaining([
      `Helena Prado: Anulou a entrada de ${recente?.nome}`,
      'Marcos Ribeiro: Entregou 1 caixa a Pedro Dias',
      'Marcos Ribeiro: Cancelou a autorização de Breno Carvalho',
      'Helena Prado: Bloqueou Caio Prates',
      'Helena Prado: Desbloqueou Caio Prates',
      'Helena Prado: Resolveu o recado de Marcos Ribeiro',
      'Helena Prado: Reabriu o recado de Marcos Ribeiro',
      'Helena Prado: Adicionou o cadastro de Tiago Castro',
    ]),
  );
  expect(agora.filter((texto) => texto.includes('Editou a autorização'))).toHaveLength(2);
  expect(agora.filter((texto) => texto.includes('Importou'))).toEqual(['Helena Prado: Importou moradores-dezembro.xlsx']);
  expect(agora.indexOf('Helena Prado: Desbloqueou Caio Prates')).toBeLessThan(agora.indexOf('Helena Prado: Bloqueou Caio Prates'));
  expect((await buscar()).map(escrever)).toContain('Marcos Ribeiro: Autorizou Bruno Carvalho');
});

it('acha a importação por quem mudou, pela unidade e pela placa', async () => {
  const acoes = await buscar(2);
  const importacao = acoes.find(({ alvo }) => alvo === 'veiculos-dezembro.xlsx');
  const mudanca = importacao?.importacao?.mudancas[0];
  const placa = importacao?.placas[0] ?? '';
  expect(placa).not.toBe('');
  for (const busca of [mudanca?.nome ?? '', placa, placa.replace('-', '').toLowerCase()]) {
    expect(filtrarAcoes(acoes, { filtro: 'CADASTRO', usuario: null, busca })).toContain(importacao);
  }
});
