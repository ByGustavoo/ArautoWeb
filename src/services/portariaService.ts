import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { estaParada } from '@/regras/encomendas';
import { valeEm } from '@/regras/statusDaConsulta';
import { ehSindico } from '@/regras/usuarios';
import type { PainelPortariaResponseDTO, ResumoPortariaResponseDTO } from '@/types/dto/portaria';
import { listarEncomendasPendentes } from './encomendasService';
import { listarMovimento } from './entradasService';
import { listarRecadosEmAberto } from './passagemDeTurnoService';
import { listarPedidosDeSenha } from './pedidosDeSenhaService';
import { listarAutorizacoes } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;

const responder = <T>(dados: T) => new Promise<T>((concluir) => setTimeout(() => concluir(dados), DEMORA_FICTICIA_MS));

export function buscarPainelDaPortaria(idUsuario: string): Promise<PainelPortariaResponseDTO> {
  const entradasDeHoje = listarMovimento().flatMap((entrada) => {
    const { unidade, situacao, dataHora } = entrada;
    const ehDeHoje = dataHora.slice(0, 10) === AGORA_FICTICIO.slice(0, 10);
    return ehDeHoje && situacao === 'REGISTRADA' && unidade ? [{ ...entrada, unidade }] : [];
  });
  return responder({
    autorizacoesDeHoje: listarAutorizacoes().filter(({ validade }) => valeEm(validade, AGORA_FICTICIO)),
    entradasDeHoje,
    recadosEmAberto: listarRecadosEmAberto(idUsuario).sort((a, b) => Number(a.lido) - Number(b.lido)),
    encomendasPendentes: listarEncomendasPendentes(),
  });
}

export function buscarResumoDaPortaria(idUsuario: string): Promise<ResumoPortariaResponseDTO> {
  const pendentes = listarEncomendasPendentes();
  const recados = listarRecadosEmAberto(idUsuario);
  const quemPediu = REGISTROS_DA_SESSAO.usuarios.find(({ id }) => id === idUsuario);
  return responder({
    encomendasPendentes: pendentes.length,
    encomendasParadas: pendentes.filter(({ chegada }) => estaParada(chegada, AGORA_FICTICIO)),
    recadosEmAberto: recados.length,
    recadosNaoLidos: recados.filter(({ lido }) => !lido).length,
    turnoAtual: REGISTROS_DA_SESSAO.turno,
    pedidosDeSenha: quemPediu && ehSindico(quemPediu) ? listarPedidosDeSenha() : [],
  });
}
