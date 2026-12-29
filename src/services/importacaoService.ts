import { LINHAS_DA_PLANILHA } from '@/mocks/planilha';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { compararPlanilha } from '@/regras/importacao';
import type {
  ImportarPlanilhaRequestDTO,
  LerPlanilhaRequestDTO,
  PlanilhaImportadaResponseDTO,
  PlanilhaLidaResponseDTO,
} from '@/types/dto/importacao';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarBloqueios } from './regrasDeAcessoService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

function exigirSindico({ perfil }: UsuarioResponseDTO): void {
  if (perfil !== 'SINDICO') throw new Error('Só o síndico pode importar planilha.');
}

export async function lerPlanilha(
  { arquivo }: LerPlanilhaRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<PlanilhaLidaResponseDTO> {
  await esperar();
  exigirSindico(usuario);
  return {
    arquivo,
    lidaEm: AGORA_FICTICIO,
    linhas: [...LINHAS_DA_PLANILHA],
    unidades: [...REGISTROS_DA_SESSAO.unidades],
    bloqueios: listarBloqueios(),
  };
}

export async function importarPlanilha(
  { arquivo, linhas }: ImportarPlanilhaRequestDTO,
  usuario: UsuarioResponseDTO,
): Promise<PlanilhaImportadaResponseDTO> {
  await esperar();
  exigirSindico(usuario);
  const sessao = REGISTROS_DA_SESSAO;
  const comparacao = compararPlanilha(linhas, sessao.unidades, listarBloqueios());
  const mudadas = comparacao.linhas.filter(({ mudancas }) => mudancas.length > 0);
  if (mudadas.length === 0) throw new Error('A planilha não tem mudanças para salvar.');

  sessao.unidades = comparacao.unidades;
  sessao.importacoes.push({
    arquivo,
    por: usuario.nome,
    em: AGORA_FICTICIO,
    mudancas: mudadas.map(({ linha, mudancas }) => ({
      linha: linha.linha,
      nome: linha.nome,
      unidade: linha.unidade,
      mudanca: mudancas.join('. '),
    })),
  });
  return { mudancasSalvas: mudadas.length, salvaEm: AGORA_FICTICIO };
}
