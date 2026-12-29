import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { somarDias } from '@/utils/datas';
import { ENCOMENDAS_PENDENTES, ENCOMENDAS_RETIRADAS } from './encomendas';
import { DIAS_POR_JANELA, RITMO_POR_JANELA, janelaDe, porteiroDe } from './movimento';
import { AGORA_FICTICIO } from './relogio';
import { UNIDADES } from './unidades';

type RetiradaAnterior = Omit<RetiradaResponseDTO, 'ramal' | 'diasParada'>;

const TOTAIS_POR_JANELA = [268, 251, 243];
const ENCOMENDAS_POR_JANELA: Record<string, number> = {
  'b-304': 14,
  'c-105': 12,
  'a-306': 11,
  'a-205': 9,
  'b-101': 8,
  'c-604': 7,
};
const ULTIMA_CHEGADA = '2026-12-20';
const ULTIMA_RETIRADA = '2026-12-21';
const PRIMEIRO_ID = 1001;
const PASSO_ENTRE_DIAS = 97;
const DIAS_ATE_RETIRAR = [1, 0, 2, 1, 3, 5, 1];
const TIPOS = ['caixa', 'pacote', 'pacote', 'envelope', 'caixa'];
const TRANSPORTADORAS = ['Mercado Livre', 'Correios', 'Amazon', 'Shopee', 'Jadlog', 'Shopee', 'Mercado Livre'];

const DEMAIS_UNIDADES = UNIDADES.filter(
  ({ unidade, moradores }) => moradores.length > 0 && !(chaveDaUnidade(unidade) in ENCOMENDAS_POR_JANELA),
);

function sortear<T>(opcoes: readonly T[], indice: number): T | null {
  return opcoes[indice % opcoes.length] ?? null;
}

function escreverHora(hora: number, minuto: number): string {
  return `${String(hora).padStart(2, '0')}:${String(minuto % 60).padStart(2, '0')}`;
}

function escolherDestinos(janela: number, total: number): UnidadeResponseDTO[] {
  const registradas = [...ENCOMENDAS_PENDENTES, ...ENCOMENDAS_RETIRADAS].filter(
    ({ chegada }) => janelaDe(chegada) === janela,
  );
  const maisFrequentes = Object.entries(ENCOMENDAS_POR_JANELA).flatMap(([chave, meta]) => {
    const esperadas = Math.round(meta * (RITMO_POR_JANELA[janela] ?? 1));
    const jaChegaram = registradas.filter(({ unidade }) => chaveDaUnidade(unidade) === chave).length;
    const destino = UNIDADES.find(({ unidade }) => chaveDaUnidade(unidade) === chave);
    return destino ? Array.from({ length: esperadas - jaChegaram }, () => destino) : [];
  });
  const faltam = total - registradas.length - maisFrequentes.length;
  const demais = Array.from({ length: faltam }, (_, indice) => sortear(DEMAIS_UNIDADES, indice * 37 + janela * 11));
  return [...maisFrequentes, ...demais.flatMap((destino) => destino ?? [])];
}

function gerarJanela(total: number, janela: number): Omit<RetiradaAnterior, 'id'>[] {
  const hoje = AGORA_FICTICIO.slice(0, 10);
  const primeiroDia = somarDias(hoje, 1 - (janela + 1) * DIAS_POR_JANELA);
  const ultimoDia = somarDias(hoje, -janela * DIAS_POR_JANELA);
  const dias = Array.from({ length: DIAS_POR_JANELA }, (_, indice) => somarDias(primeiroDia, indice)).filter(
    (dia) => dia <= ultimoDia && dia <= ULTIMA_CHEGADA,
  );
  const destinos = escolherDestinos(janela, total);

  return destinos.flatMap(({ unidade, moradores }, indice) => {
    const posicao = (indice * PASSO_ENTRE_DIAS) % destinos.length;
    const dia = dias[Math.floor((posicao * dias.length) / destinos.length)];
    const destinatario = sortear(moradores, indice);
    const quemRetirou = sortear(moradores, indice * 2 + 1);
    if (!dia || !destinatario || !quemRetirou) return [];

    const espera = sortear(DIAS_ATE_RETIRAR, posicao) ?? 0;
    const previsto = somarDias(dia, espera);
    const diaDaRetirada = previsto > ULTIMA_RETIRADA ? ULTIMA_RETIRADA : previsto;
    const descricao = sortear(TIPOS, posicao);
    const chegada = `${dia}T${escreverHora(8 + (posicao % 10), posicao * 13)}`;
    const retiradaEm = `${diaDaRetirada}T${escreverHora(18 + (posicao % 4), posicao * 17)}`;
    return [
      {
        unidade,
        destinatario: destinatario.nome,
        volumes: descricao !== 'envelope' && posicao % 6 === 0 ? 2 : 1,
        descricao,
        transportadora: sortear(TRANSPORTADORAS, posicao),
        chegada,
        recebidaPor: porteiroDe(chegada),
        retiradaPor: quemRetirou.nome,
        retiradaEm,
        entreguePor: porteiroDe(retiradaEm),
      },
    ];
  });
}

export const RETIRADAS_ANTERIORES: readonly RetiradaAnterior[] = TOTAIS_POR_JANELA.flatMap(gerarJanela).map(
  (retirada, indice) => ({ ...retirada, id: PRIMEIRO_ID + indice }),
);
