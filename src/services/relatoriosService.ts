import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { acharUnidade } from '@/mocks/unidades';
import { contarPorDia, contarPorUnidade, estaNoPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO, RelatorioResponseDTO, TotalDaUnidadeResponseDTO } from '@/types/dto/dashboard';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import type { Unidade } from '@/types/unidade';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function contarComTitular(itens: readonly { unidade: Unidade | null }[]): TotalDaUnidadeResponseDTO[] {
  return contarPorUnidade(itens).map((contagem) => ({
    ...contagem,
    titular:
      acharUnidade(contagem.unidade, REGISTROS_DA_SESSAO.unidades)?.moradores.find(({ titular }) => titular)?.nome ??
      null,
  }));
}

export function resumirMovimento(periodo: PeriodoRequestDTO): RelatorioResponseDTO {
  const entradas = listarMovimento().filter(
    ({ situacao, dataHora }) => situacao === 'REGISTRADA' && estaNoPeriodo(dataHora, periodo),
  );
  const encomendas = [...listarEncomendasPendentes(), ...listarRetiradas()].filter(({ chegada }) =>
    estaNoPeriodo(chegada, periodo),
  );
  return {
    entradasPorDia: contarPorDia(entradas, periodo),
    visitasPorUnidade: contarComTitular(entradas),
    encomendasPorUnidade: contarComTitular(encomendas),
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
