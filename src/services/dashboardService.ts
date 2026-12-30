import { AGORA_FICTICIO } from '@/mocks/relogio';
import { calcularNormalAteEstaHora, periodoAnterior } from '@/regras/indicadores';
import { estaNoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { DashboardResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarEncomendasPendentes } from './encomendasService';
import { listarMovimento } from './entradasService';
import { resumirMovimento } from './relatoriosService';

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
  const ehDeHoje = ({ dataHora }: { dataHora: string }) => dataHora.startsWith(AGORA_FICTICIO.slice(0, 10));
  const negadasDeHoje = negadas.filter(ehDeHoje);
  const negadasNoPeriodo = negadas.filter(({ dataHora }) => estaNoPeriodo(dataHora, periodo));
  const anterior = periodoAnterior(periodo, AGORA_FICTICIO);
  const contarNoAnterior = (entradas: typeof movimento) =>
    anterior ? entradas.filter(({ dataHora }) => estaNoPeriodo(dataHora, anterior)).length : 0;

  return {
    ...resumirMovimento(periodo),
    entradasNegadas: negadasNoPeriodo.length,
    ultimaNegadaEm: negadasNoPeriodo[0]?.dataHora ?? null,
    entradasDeHoje: registradas.filter(ehDeHoje).length,
    normalAteEstaHora: calcularNormalAteEstaHora(registradas, AGORA_FICTICIO),
    negadasDeHoje: { total: negadasDeHoje.length, ultimaEm: negadasDeHoje[0]?.dataHora ?? null },
    periodoAnterior: anterior
      ? { entradas: contarNoAnterior(registradas), negadas: contarNoAnterior(negadas) }
      : null,
    encomendasPendentes: listarEncomendasPendentes(),
  };
}
