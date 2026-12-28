import { AUTORIZACOES_DE_HOJE } from '@/mocks/autorizacoes';
import { ENTRADAS_DE_HOJE } from '@/mocks/entradas';
import { RECADOS_EM_ABERTO } from '@/mocks/recados';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { TURNO_ATUAL } from '@/mocks/turno';
import { estaParada } from '@/regras/encomendas';
import type { PainelPortariaResponseDTO, ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import { listarEncomendasPendentes } from './encomendasService';

const DEMORA_FICTICIA_MS = 150;

const responder = <T>(dados: T) => new Promise<T>((concluir) => setTimeout(() => concluir(dados), DEMORA_FICTICIA_MS));

export function buscarPainelDaPortaria(): Promise<PainelPortariaResponseDTO> {
  return responder({
    autorizacoesDeHoje: AUTORIZACOES_DE_HOJE.map((autorizacao) => ({
      ...autorizacao,
      entrouEm: autorizacao.entrouEm ?? REGISTROS_DA_SESSAO.autorizacoesUsadas.get(autorizacao.id) ?? null,
    })),
    entradasDeHoje: [...REGISTROS_DA_SESSAO.entradas, ...ENTRADAS_DE_HOJE],
    recadosEmAberto: [...RECADOS_EM_ABERTO].sort((a, b) => Number(a.lido) - Number(b.lido)),
    encomendasPendentes: listarEncomendasPendentes(),
  });
}

export function buscarResumoDaPortaria(): Promise<ResumoPortariaResponseDTO> {
  const pendentes = listarEncomendasPendentes();
  return responder({
    encomendasPendentes: pendentes.length,
    encomendasParadas: pendentes.filter(({ chegada }) => estaParada(chegada, AGORA_FICTICIO)),
    recadosEmAberto: RECADOS_EM_ABERTO.length,
    recadosNaoLidos: RECADOS_EM_ABERTO.filter(({ lido }) => !lido).length,
    turnoAtual: TURNO_ATUAL,
  });
}
