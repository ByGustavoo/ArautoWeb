import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { PedidoDeSenhaRequestDTO, PedidoDeSenhaResponseDTO } from '@/types/dto/usuario';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export async function pedirNovaSenha({ usuario }: PedidoDeSenhaRequestDTO): Promise<void> {
  await esperar();
  const sessao = REGISTROS_DA_SESSAO;
  const dono = sessao.usuarios.find((candidato) => candidato.ativo && candidato.usuario === usuario);
  const jaPediu = sessao.pedidosDeSenha.some(({ idUsuario }) => idUsuario === dono?.id);
  if (dono && !jaPediu) {
    sessao.pedidosDeSenha = [...sessao.pedidosDeSenha, { idUsuario: dono.id, em: AGORA_FICTICIO }];
  }
}

export function listarPedidosDeSenha(): PedidoDeSenhaResponseDTO[] {
  const { pedidosDeSenha, usuarios } = REGISTROS_DA_SESSAO;
  return pedidosDeSenha.flatMap(({ idUsuario, em }) => {
    const dono = usuarios.find(({ id }) => id === idUsuario);
    return dono ? [{ idUsuario, nome: dono.nome, cargo: dono.cargo, em }] : [];
  });
}

export function esquecerPedidoDeSenha(idUsuario: string): void {
  const sessao = REGISTROS_DA_SESSAO;
  sessao.pedidosDeSenha = sessao.pedidosDeSenha.filter((pedido) => pedido.idUsuario !== idUsuario);
}
