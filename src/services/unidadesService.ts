import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { ordenarUnidades } from '@/regras/unidades';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { CadastrarUnidadeRequestDTO, UnidadeDaListaResponseDTO } from '@/types/dto/unidades';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';
import { listarEncomendasPendentes } from './encomendasService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export async function buscarUnidades(): Promise<UnidadeDaListaResponseDTO[]> {
  await esperar();
  const pendentes = listarEncomendasPendentes().map(({ unidade }) => chaveDaUnidade(unidade));
  return REGISTROS_DA_SESSAO.unidades.map((unidade) => ({
    ...unidade,
    encomendasPendentes: pendentes.filter((chave) => chave === chaveDaUnidade(unidade.unidade)).length,
  }));
}

export async function cadastrarUnidade(
  { unidade, ramal, vagas, titular }: CadastrarUnidadeRequestDTO,
  { nome, perfil }: UsuarioResponseDTO,
): Promise<UnidadeResponseDTO> {
  await esperar();
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode cadastrar unidades.');
  const sessao = REGISTROS_DA_SESSAO;
  const chave = chaveDaUnidade(unidade);
  if (sessao.unidades.some((existente) => chaveDaUnidade(existente.unidade) === chave || existente.ramal === ramal)) {
    throw new Error('A unidade ou o ramal já existe.');
  }

  const cadastrada: UnidadeResponseDTO = {
    unidade,
    ramal,
    vagas,
    veiculos: [],
    moradores: titular ? [{ ...titular, titular: true }] : [],
  };
  sessao.unidades = ordenarUnidades([...sessao.unidades, cadastrada]);
  sessao.cadastrosDeUnidades.push({ unidade, por: nome, em: AGORA_FICTICIO });
  return cadastrada;
}
