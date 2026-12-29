import { describe, expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { UNIDADES } from '@/mocks/unidades';
import type { RegistrarEntradaRequestDTO } from '@/types/dto/consulta';
import { ErroBloqueio, consultar, registrarEntrada, registrarEntradaNegada } from './consultaService';
import { buscarPainelDaPortaria } from './portariaService';

const resumir = async (busca: string) =>
  (await consultar(busca)).pessoas.map(({ nome, status }) => `${nome}: ${status}`);

const leandro: RegistrarEntradaRequestDTO = {
  nome: 'Leandro Pires',
  tipo: 'VISITANTE',
  empresa: null,
  placa: null,
  documento: null,
  unidade: { bloco: 'B', apartamento: '304' },
  liberadoPor: 'Renata Dias',
  idAutorizacao: null,
};

describe('consultar', () => {
  it('traz os cinco casos combinados', async () => {
    expect(await resumir('Patrí')).toEqual(['Patrícia Lemos: AUTORIZADO', 'Patrícia Leme: CONHECIDO', 'Patrícia Lessa: MORADOR']);
    expect(await resumir('Edson')).toEqual(['Edson Falcão: BLOQUEADO', 'Edson Falcone: MORADOR', 'Edson Faria: CONHECIDO']);
    expect(await resumir('Marin')).toEqual(['Marina Teles: CONHECIDO', 'Marina Telles: CONHECIDO', 'Mariana Teles: MORADOR']);
    expect(await resumir('Renat')).toEqual(['Renata Dias: MORADOR', 'Renata Diniz: CONHECIDO', 'Renato Dias: CONHECIDO']);
    expect(await consultar('Leandro Pires')).toMatchObject({ encontrou: false });
    expect(await resumir('Leandro Pires')).toEqual(['Leandra Pires: MORADOR', 'Leandro Pinho: CONHECIDO']);
  });

  it('acha pela placa, inclusive a que está bloqueada sem ninguém identificado', async () => {
    expect(await resumir('fhn 2b47')).toEqual(['Patrícia Lemos: AUTORIZADO']);
    expect(await resumir('qnx3c58')).toEqual(['Renata Dias: MORADOR']);
    expect(await resumir('KZP4410')).toEqual(['Pessoa não identificada: BLOQUEADO']);
    expect(await consultar('ZZZ9Z99')).toEqual({ encontrou: false, pessoas: [] });
  });

  it('traz o histórico e a encomenda de quem mora', async () => {
    const [marina] = (await consultar('Marina Teles')).pessoas;
    const [renata] = (await consultar('Renata Dias')).pessoas;
    expect(marina?.visitas).toHaveLength(7);
    expect(marina?.destino?.ramal).toBe('2304');
    expect(renata?.encomendas).toHaveLength(1);
    expect(renata?.visitas.slice(0, 2).map(({ nome }) => nome)).toEqual(['Rafael Nogueira', 'Nelson Braga']);
  });
});

it('tem as 138 unidades combinadas', () => {
  expect(UNIDADES).toHaveLength(138);
});

describe('registrar', () => {
  it('guarda a entrada, e a pessoa passa a ser conhecida', async () => {
    const visita = await registrarEntrada(leandro, 'Marcos Ribeiro');
    expect(visita).toMatchObject({ morador: 'Renata Dias', porteiro: 'Marcos Ribeiro', negada: false });
    expect(await resumir('Leandro Pires')).toContain('Leandro Pires: CONHECIDO');
    expect((await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).entradasDeHoje[0]).toMatchObject({ id: 24, nome: 'Leandro Pires' });
  });

  it('marca a autorização como usada', async () => {
    await registrarEntrada({ ...leandro, nome: 'Patrícia Lemos', idAutorizacao: 1 }, 'Marcos Ribeiro');
    const { autorizacoesDeHoje } = await buscarPainelDaPortaria(IDS_FICTICIOS.marcos);
    expect(autorizacoesDeHoje.filter(({ entrouEm }) => entrouEm)).toHaveLength(3);
  });

  it('não registra a entrada com placa bloqueada', async () => {
    await expect(registrarEntrada({ ...leandro, placa: 'kzp4410' }, 'Marcos Ribeiro')).rejects.toBeInstanceOf(ErroBloqueio);
  });

  it('guarda a entrada negada só no histórico', async () => {
    const antes = (await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).entradasDeHoje.length;
    await registrarEntradaNegada({ ...leandro, nome: 'Edson Falcão', motivo: null }, 'Marcos Ribeiro');
    const [edson] = (await consultar('Edson Falcão')).pessoas;
    expect(edson?.visitas.filter(({ negada }) => negada)).toHaveLength(2);
    expect((await buscarPainelDaPortaria(IDS_FICTICIOS.marcos)).entradasDeHoje).toHaveLength(antes);
  });
});
