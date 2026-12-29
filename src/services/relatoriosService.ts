import { contarPorDia, contarPorUnidade, estaNoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO, RelatorioResponseDTO } from '@/types/dto/dashboard';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export function resumirMovimento(periodo: PeriodoRequestDTO): RelatorioResponseDTO {
  const entradas = listarMovimento().filter(
    ({ situacao, dataHora }) => situacao === 'REGISTRADA' && estaNoPeriodo(dataHora, periodo),
  );
  const encomendas = [...listarEncomendasPendentes(), ...listarRetiradas()].filter(({ chegada }) =>
    estaNoPeriodo(chegada, periodo),
  );
  return {
    entradasPorDia: contarPorDia(entradas, periodo),
    visitasPorUnidade: contarPorUnidade(entradas),
    encomendasPorUnidade: contarPorUnidade(encomendas),
  };
}

export async function buscarRelatorio(
  periodo: PeriodoRequestDTO,
  { perfil }: Pick<UsuarioResponseDTO, 'perfil'>,
): Promise<RelatorioResponseDTO> {
  await esperar();
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode ver os relatórios.');
  return resumirMovimento(periodo);
}
