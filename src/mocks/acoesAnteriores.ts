import type { AcaoEmUnidade, AcaoEmUsuario, EdicaoDeAutorizacao, Importacao } from '@/regras/registroDeAcoes';
import { formatarPlaca } from '@/utils/placas';
import { AUTORIZACOES } from './autorizacoes';
import { UNIDADES } from './unidades';

const SINDICA = 'Helena Prado';

export const ACOES_ANTERIORES: readonly AcaoEmUnidade[] = [
  { unidade: { bloco: 'B', apartamento: '506' }, acao: 'Adicionou o cadastro de', alvo: 'Nina Gomes', por: SINDICA, em: '2026-12-02T10:18' },
  { unidade: { bloco: 'A', apartamento: '405' }, acao: 'Editou a unidade', alvo: null, por: SINDICA, em: '2026-12-09T16:35' },
  { unidade: { bloco: 'C', apartamento: '304' }, acao: 'Editou o cadastro de', alvo: 'Lia Falcone', por: SINDICA, em: '2026-12-17T11:07' },
  { unidade: { casa: '08' }, acao: 'Adicionou o cadastro de', alvo: 'Teresa Sampaio', por: SINDICA, em: '2026-12-21T09:44' },
  { unidade: { bloco: 'C', apartamento: '105' }, acao: 'Mudou o telefone de', alvo: 'Milena Castro', por: SINDICA, em: '2026-12-26T09:30' },
];

export const ACOES_EM_USUARIOS_ANTERIORES: readonly AcaoEmUsuario[] = [
  { acao: 'Desativou o acesso de', alvo: 'Otto Lins', por: SINDICA, em: '2026-09-30T18:20' },
];

const UNIDADES_COM_VEICULO = UNIDADES.filter(({ moradores, veiculos }) => moradores.length > 0 && veiculos.length > 0);

export const IMPORTACOES_ANTERIORES: readonly Importacao[] = [
  {
    arquivo: 'veiculos-dezembro.xlsx',
    por: SINDICA,
    em: '2026-12-25T16:10',
    mudancas: UNIDADES_COM_VEICULO.filter((_, indice) => indice % 7 === 2)
      .slice(0, 12)
      .flatMap(({ unidade, moradores, veiculos }, indice) =>
        moradores.slice(0, 1).map(({ nome }) => ({
          linha: indice * 3 + 2,
          nome,
          unidade,
          mudanca: `Placa nova: ${formatarPlaca(veiculos[0]?.placa ?? '')}`,
        })),
      ),
  },
];

export const EDICOES_ANTERIORES: readonly EdicaoDeAutorizacao[] = AUTORIZACOES.flatMap((autorizacao) =>
  autorizacao.alteracao ? [{ antes: { ...autorizacao, alteracao: null }, ...autorizacao.alteracao }] : [],
);
