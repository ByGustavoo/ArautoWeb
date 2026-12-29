import { AGORA_FICTICIO } from '@/mocks/relogio';
import { contarPorDia, contarPorUnidade, estaNoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { DashboardResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export async function buscarDashboard(
  periodo: PeriodoRequestDTO,
  { perfil }: Pick<UsuarioResponseDTO, 'perfil'>,
): Promise<DashboardResponseDTO> {
  await esperar();
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode ver o Dashboard.');

  const movimento = listarMovimento();
  const registradas = movimento.filter(({ situacao }) => situacao === 'REGISTRADA');
  const negadas = movimento.filter(({ situacao }) => situacao === 'NEGADA');
  const noPeriodo = registradas.filter(({ dataHora }) => estaNoPeriodo(dataHora, periodo));
  const ehDeHoje = ({ dataHora }: { dataHora: string }) => dataHora.startsWith(AGORA_FICTICIO.slice(0, 10));
  const negadasDeHoje = negadas.filter(ehDeHoje);
  const encomendasPendentes = listarEncomendasPendentes();

  return {
    entradasPorDia: contarPorDia(noPeriodo, periodo),
    entradasNegadas: negadas.filter(({ dataHora }) => estaNoPeriodo(dataHora, periodo)).length,
    entradasDeHoje: registradas.filter(ehDeHoje).length,
    negadasDeHoje: { total: negadasDeHoje.length, ultimaEm: negadasDeHoje[0]?.dataHora ?? null },
    visitasPorUnidade: contarPorUnidade(noPeriodo),
    encomendasPorUnidade: contarPorUnidade(
      [...encomendasPendentes, ...listarRetiradas()].filter(({ chegada }) => estaNoPeriodo(chegada, periodo)),
    ),
    encomendasPendentes,
  };
}
