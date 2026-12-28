import { AUTORIZACOES_DE_HOJE } from '@/mocks/autorizacoes';
import { RECADOS_EM_ABERTO } from '@/mocks/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { TURNO_ATUAL } from '@/mocks/turno';
import { estaParada } from '@/regras/encomendas';
import type { PainelPortariaResponseDTO, ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import { listarEncomendasPendentes } from './encomendasService';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;

const responder = <T>(dados: T) => new Promise<T>((concluir) => setTimeout(() => concluir(dados), DEMORA_FICTICIA_MS));

export function buscarPainelDaPortaria(): Promise<PainelPortariaResponseDTO> {
  const entradasDeHoje = listarMovimento().flatMap((entrada) => {
    const { unidade, situacao, dataHora } = entrada;
    const ehDeHoje = dataHora.slice(0, 10) === AGORA_FICTICIO.slice(0, 10);
    return ehDeHoje && situacao === 'REGISTRADA' && unidade ? [{ ...entrada, unidade }] : [];
  });
  return responder({
    autorizacoesDeHoje: AUTORIZACOES_DE_HOJE.map((autorizacao) => ({
      ...autorizacao,
      entrouEm: entradasDeHoje.find((entrada) => entrada.autorizacao?.id === autorizacao.id)?.dataHora ?? null,
    })),
    entradasDeHoje,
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
