import { ehBuscaPorPlaca } from '@/regras/buscaDePessoas';
import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { formatarPlaca, placaValida } from '@/utils/placas';

export const ID_DA_PESSOA_NOVA = 'nova';
export const NOME_PENDENTE = 'Pessoa nova';

export function criarPessoaNova(busca: string): PessoaConsultadaResponseDTO {
  const porPlaca = ehBuscaPorPlaca(busca);
  return {
    id: ID_DA_PESSOA_NOVA,
    nome: porPlaca ? NOME_PENDENTE : capitalizarNome(busca),
    tipo: 'VISITANTE',
    empresa: null,
    documento: null,
    placa: porPlaca && placaValida(busca) ? formatarPlaca(busca) : null,
    status: 'NOVO',
    destino: null,
    visitas: [],
    autorizacao: null,
    bloqueio: null,
    encomendas: [],
  };
}
