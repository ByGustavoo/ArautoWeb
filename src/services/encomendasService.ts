import { ENCOMENDAS_PENDENTES, ENCOMENDAS_RETIRADAS } from '@/mocks/encomendas';
import { RETIRADAS_ANTERIORES } from '@/mocks/retiradasAnteriores';
import { PRIMEIRO_DIA_COM_MOVIMENTO } from '@/mocks/movimento';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { acharUnidade } from '@/mocks/unidades';
import type {
  EncomendasResponseDTO,
  RegistrarChegadaRequestDTO,
  RegistrarRetiradaRequestDTO,
  RetiradaResponseDTO,
} from '@/types/dto/encomendas';
import type { EncomendaPendenteResponseDTO, EncomendaResponseDTO } from '@/types/dto/portaria';
import type { Unidade } from '@/types/unidade';
import { diasEntre } from '@/utils/datas';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function ramalDa(unidade: Unidade): string {
  return acharUnidade(unidade, REGISTROS_DA_SESSAO.unidades)?.ramal ?? '';
}

export function listarEncomendasPendentes(): EncomendaPendenteResponseDTO[] {
  const { encomendas, retiradas } = REGISTROS_DA_SESSAO;
  return [...ENCOMENDAS_PENDENTES, ...encomendas]
    .filter(({ id }) => !retiradas.some((retirada) => retirada.id === id))
    .map((encomenda) => ({
      ...encomenda,
      ramal: ramalDa(encomenda.unidade),
      diasParada: diasEntre(encomenda.chegada, AGORA_FICTICIO),
    }))
    .sort((a, b) => b.diasParada - a.diasParada);
}

export function listarRetiradas(): RetiradaResponseDTO[] {
  const anteriores = [...ENCOMENDAS_RETIRADAS, ...RETIRADAS_ANTERIORES].map((retirada) => ({
    ...retirada,
    ramal: ramalDa(retirada.unidade),
    diasParada: diasEntre(retirada.chegada, retirada.retiradaEm),
  }));
  return [...REGISTROS_DA_SESSAO.retiradas, ...anteriores].sort((a, b) => b.retiradaEm.localeCompare(a.retiradaEm));
}

export async function buscarEncomendas(): Promise<EncomendasResponseDTO> {
  await esperar();
  return {
    pendentes: listarEncomendasPendentes(),
    retiradas: listarRetiradas().filter(({ retiradaEm }) => retiradaEm >= PRIMEIRO_DIA_COM_MOVIMENTO),
    unidades: [...REGISTROS_DA_SESSAO.unidades],
  };
}

export async function registrarChegada(
  dados: RegistrarChegadaRequestDTO,
  autor: string,
): Promise<EncomendaResponseDTO> {
  await esperar();
  const { encomendas } = REGISTROS_DA_SESSAO;
  const encomenda: EncomendaResponseDTO = {
    ...dados,
    id: ENCOMENDAS_PENDENTES.length + encomendas.length + 1,
    chegada: AGORA_FICTICIO,
    recebidaPor: autor,
  };
  encomendas.push(encomenda);
  return encomenda;
}

export async function registrarRetirada(
  { idEncomenda, retiradaPor }: RegistrarRetiradaRequestDTO,
  autor: string,
): Promise<RetiradaResponseDTO> {
  await esperar();
  const pendente = listarEncomendasPendentes().find(({ id }) => id === idEncomenda);
  if (!pendente) throw new Error('A encomenda não está mais pendente.');

  const retirada = { ...pendente, retiradaPor, retiradaEm: AGORA_FICTICIO, entreguePor: autor };
  REGISTROS_DA_SESSAO.retiradas.unshift(retirada);
  return retirada;
}
