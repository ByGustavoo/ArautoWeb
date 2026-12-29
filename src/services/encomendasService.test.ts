import { expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import { buscarEncomendas, registrarChegada, registrarRetirada } from './encomendasService';
import { buscarResumoDaPortaria } from './portariaService';

it('tira da lista a encomenda retirada e atualiza o total do menu', async () => {
  const retirada = await registrarRetirada({ idEncomenda: 1, retiradaPor: 'Bruno Lopes' }, 'Marcos Ribeiro');
  expect(retirada).toMatchObject({ retiradaPor: 'Bruno Lopes', entreguePor: 'Marcos Ribeiro' });
  const { pendentes, retiradas } = await buscarEncomendas();
  expect(pendentes.map(({ id }) => id)).not.toContain(1);
  expect(retiradas[0]).toMatchObject({ id: 1, ramal: '3604', diasParada: 11 });
  expect(retiradas.filter(({ retiradaEm }) => retiradaEm.startsWith('2026-12-26'))).toHaveLength(3);
  expect(await buscarResumoDaPortaria(IDS_FICTICIOS.marcos)).toMatchObject({ encomendasPendentes: 13 });
  await expect(registrarRetirada({ idEncomenda: 1, retiradaPor: 'Bruno Lopes' }, 'Marcos Ribeiro')).rejects.toThrow();
});

it('põe a encomenda que chegou no fim da lista, com o ramal', async () => {
  const nova = await registrarChegada(
    {
      unidade: { bloco: 'A', apartamento: '503' },
      destinatario: 'Lúcia Neri',
      transportadora: null,
      volumes: 2,
      descricao: null,
    },
    'Marcos Ribeiro',
  );
  const { pendentes } = await buscarEncomendas();
  expect(pendentes[pendentes.length - 1]).toMatchObject({ id: nova.id, ramal: '1503', diasParada: 0 });
});
