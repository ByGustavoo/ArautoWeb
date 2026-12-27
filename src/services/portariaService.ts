import { AUTORIZACOES_DE_HOJE } from '@/mocks/autorizacoes';
import { ENCOMENDAS_PENDENTES } from '@/mocks/encomendas';
import { ENTRADAS_DE_HOJE } from '@/mocks/entradas';
import { ramalFicticio } from '@/mocks/ramais';
import { RECADOS_EM_ABERTO } from '@/mocks/recados';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { TURNO_ATUAL } from '@/mocks/turno';
import { estaParada } from '@/regras/encomendas';
import type {
  EncomendaPendenteResponseDTO,
  PainelPortariaResponseDTO,
  ResumoPortariaResponseDTO,
} from '@/types/dto/portaria';
import { diasEntre } from '@/utils/datas';

const DEMORA_FICTICIA_MS = 150;

const responder = <T>(dados: T) => new Promise<T>((concluir) => setTimeout(() => concluir(dados), DEMORA_FICTICIA_MS));

function listarPendentes(): EncomendaPendenteResponseDTO[] {
  return ENCOMENDAS_PENDENTES.map((encomenda) => ({
    ...encomenda,
    ramal: ramalFicticio(encomenda.unidade),
    diasParada: diasEntre(encomenda.chegada, AGORA_FICTICIO),
  })).sort((a, b) => b.diasParada - a.diasParada);
}

export function buscarPainelDaPortaria(): Promise<PainelPortariaResponseDTO> {
  return responder({
    autorizacoesDeHoje: [...AUTORIZACOES_DE_HOJE],
    entradasDeHoje: [...ENTRADAS_DE_HOJE],
    recadosEmAberto: [...RECADOS_EM_ABERTO].sort((a, b) => Number(a.lido) - Number(b.lido)),
    encomendasPendentes: listarPendentes(),
  });
}

export function buscarResumoDaPortaria(): Promise<ResumoPortariaResponseDTO> {
  return responder({
    encomendasPendentes: ENCOMENDAS_PENDENTES.length,
    encomendasParadas: listarPendentes().filter(({ chegada }) => estaParada(chegada, AGORA_FICTICIO)),
    recadosEmAberto: RECADOS_EM_ABERTO.length,
    recadosNaoLidos: RECADOS_EM_ABERTO.filter(({ lido }) => !lido).length,
    turnoAtual: TURNO_ATUAL,
  });
}
