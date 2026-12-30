import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { MOVIMENTO, TOTAIS_POR_DIA } from '@/mocks/movimento';
import { resumirEntradas } from '@/regras/entradas';
import { registrarEntrada } from './consultaService';
import { anularEntrada, buscarEntradasDoDia } from './entradasService';
import { buscarPainelDaPortaria } from './portariaService';

const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null } as const;

it('traz os números combinados de hoje e dos últimos 30 dias', async () => {
  const { entradas, primeiroDia } = await buscarEntradasDoDia('2026-12-26');
  expect(resumirEntradas(entradas)).toBe('23 pessoas entraram, 1 foi barrada e 1 foi registrada por engano');
  expect(entradas[0]).toMatchObject({ nome: 'Rafael Nogueira', liberadoPor: 'Renata Dias', autorizacao: { id: 5 } });

  const noPeriodo = MOVIMENTO.filter(({ dataHora }) => dataHora.slice(0, 10) >= primeiroDia);
  const feitas = noPeriodo.filter(({ situacao }) => situacao === 'REGISTRADA');
  expect(feitas).toHaveLength(1188);
  expect(feitas.filter(({ tipo }) => tipo === 'VISITANTE')).toHaveLength(700);
  expect(noPeriodo.filter(({ situacao }) => situacao === 'NEGADA')).toHaveLength(7);
  expect(new Set(MOVIMENTO.map(({ id }) => id)).size).toBe(MOVIMENTO.length);
  expect(MOVIMENTO.every(({ dataHora }) => /^2026-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(dataHora))).toBe(true);
  const todas = MOVIMENTO.filter(({ situacao }) => situacao === 'REGISTRADA');
  for (const { dia, visitantes, entregadores } of TOTAIS_POR_DIA) {
    expect(todas.filter(({ dataHora }) => dataHora.startsWith(dia))).toHaveLength(visitantes + entregadores);
  }
});

it('anula a entrada, que continua na lista e sai dos totais da Portaria', async () => {
  const visita = await registrarEntrada(
    {
      nome: 'Patrícia Lemos',
      tipo: 'VISITANTE',
      empresa: null,
      placa: null,
      documento: null,
      unidade: { bloco: 'C', apartamento: '201' },
      liberadoPor: 'Regina Vasques',
      idAutorizacao: 1,
    },
    marcos.nome,
  );
  const usadas = async () =>
    (await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).autorizacoesDeHoje.filter(({ entrouEm }) => entrouEm).map(({ id }) => id);
  expect(await usadas()).toContain(1);

  await anularEntrada(Number(visita.id), marcos);
  const { entradas } = await buscarEntradasDoDia('2026-12-26');
  expect(entradas[0]).toMatchObject({ nome: 'Patrícia Lemos', situacao: 'ANULADA', anulacao: { por: marcos.nome } });
  expect((await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).entradasDeHoje).toHaveLength(23);
  expect(await usadas()).not.toContain(1);
  await expect(anularEntrada(23, marcos)).rejects.toThrow();
});
