import { expect, it } from 'vitest';
import { REGISTROS_DA_SESSAO } from '@/mocks/registros';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { buscarCondominio, mudarNomeDoCondominio } from './condominioService';
import { buscarRegistroDeAcoes } from './registroDeAcoesService';

const achar = (login: string) =>
  REGISTROS_DA_SESSAO.usuarios.find(({ usuario }) => usuario === login) as UsuarioResponseDTO;
const helena = achar('helena.prado');
const HOJE = { inicio: '2026-12-26', fim: '2026-12-26' };

it('recusa o porteiro e o nome inválido, sem mudar nada', async () => {
  await expect(mudarNomeDoCondominio({ nome: 'Outro nome' }, achar('marcos.ribeiro'))).rejects.toThrow('Só o síndico');
  await expect(mudarNomeDoCondominio({ nome: ' ' }, helena)).rejects.toThrow('Informe o nome');
  expect(await buscarCondominio()).toMatchObject({ nome: 'Residencial Jardim das Acácias', mudanca: null });
});

it('muda o nome e anota o antigo e o novo no Registro de ações', async () => {
  await mudarNomeDoCondominio({ nome: ' Condomínio  Jardim das Acácias ' }, helena);
  await mudarNomeDoCondominio({ nome: 'Condomínio Jardim das Acácias' }, helena);
  expect(await buscarCondominio()).toMatchObject({
    nome: 'Condomínio Jardim das Acácias',
    mudanca: { por: 'Helena Prado', em: '2026-12-26T14:32' },
  });

  const { acoes } = await buscarRegistroDeAcoes(HOJE, helena);
  expect(acoes.filter(({ descricao }) => descricao.startsWith('Mudou o nome do condomínio'))).toMatchObject([
    {
      por: 'Helena Prado',
      tipo: 'CADASTRO',
      descricao: 'Mudou o nome do condomínio de Residencial Jardim das Acácias para',
      alvo: 'Condomínio Jardim das Acácias',
    },
  ]);
});
