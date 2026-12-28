import { MOVIMENTO, PRIMEIRO_DIA_COM_MOVIMENTO } from '@/mocks/movimento';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { ENTRADAS_DE_HOJE } from '@/mocks/entradas';
import { situacaoDaAnulacao } from '@/regras/entradas';
import type { EntradasDoDiaResponseDTO, RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export function listarMovimento(): RegistroDeEntradaResponseDTO[] {
  const { movimento, anulacoes } = REGISTROS_DA_SESSAO;
  return [...movimento, ...MOVIMENTO]
    .map((entrada) => {
      const anulacao = anulacoes.get(entrada.id);
      return anulacao ? { ...entrada, situacao: 'ANULADA' as const, anulacao } : entrada;
    })
    .sort((a, b) => b.dataHora.localeCompare(a.dataHora) || b.id - a.id);
}

export function guardarNoMovimento(
  dados: Omit<RegistroDeEntradaResponseDTO, 'id' | 'dataHora' | 'anulacao'>,
): RegistroDeEntradaResponseDTO {
  const { movimento } = REGISTROS_DA_SESSAO;
  const entrada = {
    ...dados,
    id: ENTRADAS_DE_HOJE.length + movimento.length + 1,
    dataHora: AGORA_FICTICIO,
    anulacao: null,
  };
  movimento.push(entrada);
  return entrada;
}

export async function buscarEntradasDoDia(dia: string): Promise<EntradasDoDiaResponseDTO> {
  await esperar();
  return {
    dia,
    primeiroDia: PRIMEIRO_DIA_COM_MOVIMENTO,
    entradas: listarMovimento().filter(({ dataHora }) => dataHora.startsWith(dia)),
  };
}

export async function anularEntrada(idEntrada: number, usuario: UsuarioResponseDTO): Promise<void> {
  await esperar();
  const entrada = listarMovimento().find(({ id }) => id === idEntrada);
  if (!entrada || !situacaoDaAnulacao(entrada, usuario, AGORA_FICTICIO).pode) {
    throw new Error('Esta entrada não pode ser anulada.');
  }
  REGISTROS_DA_SESSAO.anulacoes.set(idEntrada, { por: usuario.nome, em: AGORA_FICTICIO });
}
