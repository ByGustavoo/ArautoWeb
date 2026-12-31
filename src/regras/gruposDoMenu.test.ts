import { DoorOpen } from 'lucide-react';
import { expect, it } from 'vitest';
import type { ItemNavegacao } from '@/constants/navegacao';
import type { ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import { contarAvisos, grupoEstaAberto, ordenarCascata } from './gruposDoMenu';

const item = (contagem?: ItemNavegacao['contagem']): ItemNavegacao => ({
  rotulo: 'Tela',
  icone: DoorOpen,
  destino: '/tela',
  contagem,
});

const resumo = {
  encomendasPendentes: 14,
  recadosNaoLidos: 1,
} as unknown as ResumoPortariaResponseDTO;

it('soma no grupo os avisos das telas de dentro', () => {
  expect(contarAvisos(resumo, [item(), item('encomendasPendentes'), item('recadosNaoLidos')])).toBe(15);
  expect(contarAvisos(resumo, [item('recadosNaoLidos')])).toBe(1);
});

it('não mostra aviso enquanto o resumo não chegou', () => {
  expect(contarAvisos(null, [item('encomendasPendentes'), item('recadosNaoLidos')])).toBe(0);
});

it('abre de início o grupo do dia a dia e o que tem a tela atual', () => {
  const movimento = { rotulo: 'Movimento', icone: DoorOpen, comecaAberto: true };
  const gestao = { rotulo: 'Gestão', icone: DoorOpen, comecaAberto: false };
  expect(grupoEstaAberto(movimento, {}, false)).toBe(true);
  expect(grupoEstaAberto(gestao, {}, false)).toBe(false);
  expect(grupoEstaAberto(gestao, {}, true)).toBe(true);
});

it('respeita o que a pessoa deixou aberto ou fechado', () => {
  const movimento = { rotulo: 'Movimento', icone: DoorOpen, comecaAberto: true };
  expect(grupoEstaAberto(movimento, { Movimento: false }, true)).toBe(false);
  expect(grupoEstaAberto({ ...movimento, comecaAberto: false }, { Movimento: true }, false)).toBe(true);
});

it('numera a cascata do menu de cima para baixo, contando o título de cada grupo', () => {
  const dia = { rotulo: 'Dia a dia', icone: DoorOpen, comecaAberto: true };
  expect(ordenarCascata([{ itens: [item()] }, { grupo: dia, itens: [item(), item()] }, { itens: [item()] }])).toEqual({
    inicios: [1, 2, 5],
    ultima: 5,
  });
});
