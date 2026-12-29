import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { USUARIOS_FICTICIOS } from '@/mocks/usuarios';
import { estaNoPeriodo } from '@/regras/movimentoNoPeriodo';
import { montarAcoes } from '@/regras/registroDeAcoes';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import type { RegistroDeAcoesResponseDTO } from '@/types/dto/registroDeAcoes';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { listarEncomendasPendentes, listarRetiradas } from './encomendasService';
import { listarMovimento } from './entradasService';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

const ehSindico = ({ perfil }: Pick<UsuarioResponseDTO, 'perfil'>) => perfil === 'SINDICO';

export async function buscarRegistroDeAcoes(
  periodo: PeriodoRequestDTO,
  usuario: Pick<UsuarioResponseDTO, 'perfil'>,
): Promise<RegistroDeAcoesResponseDTO> {
  await esperar();
  if (!ehSindico(usuario)) throw new Error('Só o síndico pode ver o registro de ações.');
  const acoes = montarAcoes({
    ...REGISTROS_DA_SESSAO,
    encomendas: listarEncomendasPendentes(),
    retiradas: listarRetiradas(),
    entradas: listarMovimento(),
  });
  return {
    acoes: acoes.filter(({ em }) => estaNoPeriodo(em, periodo)),
    usuarios: [...USUARIOS_FICTICIOS]
      .sort((a, b) => Number(b.ativo) - Number(a.ativo) || Number(ehSindico(b)) - Number(ehSindico(a)))
      .map(({ nome, cargo, ativo }) => ({ nome, cargo, ativo })),
  };
}
