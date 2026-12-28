import type { PessoaConsultadaResponseDTO, PessoaNaPortariaRequestDTO } from '@/types/dto/consulta';

export function dadosDaPessoa(pessoa: PessoaConsultadaResponseDTO): PessoaNaPortariaRequestDTO {
  const { nome, tipo, empresa, placa, documento, destino } = pessoa;
  return {
    nome,
    tipo: tipo === 'ENTREGADOR' ? 'ENTREGADOR' : 'VISITANTE',
    empresa,
    placa,
    documento,
    unidade: destino?.unidade ?? null,
  };
}
