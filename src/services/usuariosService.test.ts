import { beforeEach, expect, it, vi } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import type { UsuarioDoSistemaResponseDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

const NOVO = { nome: 'Tiago Moreira', usuario: 'tiago.moreira', perfil: 'PORTEIRO' as const, turno: null };

async function montar() {
  vi.resetModules();
  const { REGISTROS_DA_SESSAO: sessao } = await import('@/mocks/registros');
  const { abrirNosDadosDeExemplo } = await import('./autenticacaoService');
  const servico = await import('./usuariosService');
  const achar = (usuario: string) => {
    const encontrado = sessao.usuarios.find((candidato) => candidato.usuario === usuario);
    if (!encontrado) throw new Error(`Falta ${usuario}`);
    return encontrado;
  };
  const helena: UsuarioResponseDTO = achar('helena.prado');
  const buscar = async (usuario: string): Promise<UsuarioDoSistemaResponseDTO | undefined> =>
    (await servico.buscarUsuarios(helena)).usuarios.find((candidato) => candidato.usuario === usuario);
  const ultimaAcao = () => sessao.acoesEmUsuarios.at(-1);
  return { sessao, servico, abrirNosDadosDeExemplo, achar, helena, buscar, ultimaAcao };
}

let c: Awaited<ReturnType<typeof montar>>;

beforeEach(async () => {
  c = await montar();
});

it('só atende o síndico', async () => {
  const marcos = c.achar('marcos.ribeiro');
  const tentativas = [
    c.servico.buscarUsuarios(marcos),
    c.servico.criarUsuario(NOVO, marcos),
    c.servico.editarUsuario(IDS_FICTICIOS.joana, NOVO, marcos),
    c.servico.gerarNovaSenha(IDS_FICTICIOS.joana, marcos),
    c.servico.desativarUsuario(IDS_FICTICIOS.joana, marcos),
    c.servico.reativarUsuario(IDS_FICTICIOS.otto, marcos),
  ];
  for (const resposta of await Promise.allSettled(tentativas)) expect(resposta.status).toBe('rejected');
  expect(c.sessao.usuarios).toHaveLength(5);
});

it('lista sem nenhuma senha, com o síndico primeiro e os desativados no fim', async () => {
  const { usuarios } = await c.servico.buscarUsuarios(c.helena);
  expect(usuarios.map(({ nome }) => nome)).toEqual([
    'Helena Prado',
    'Marcos Ribeiro',
    'Joana Melo',
    'Antônio Farias',
    'Otto Lins',
  ]);
  for (const usuario of usuarios) {
    expect(usuario).not.toHaveProperty('senha');
    expect(usuario).not.toHaveProperty('senhaProvisoria');
  }
});

it('cria com senha provisória, que a pessoa troca no primeiro acesso', async () => {
  const { senha } = await c.servico.criarUsuario(NOVO, c.helena);
  expect(await c.buscar('tiago.moreira')).toMatchObject({ ativo: true, cargo: 'Porteiro', ultimoAcesso: null });
  expect(c.ultimaAcao()).toMatchObject({ acao: 'Criou o usuário de', alvo: 'Tiago Moreira', por: 'Helena Prado' });

  expect(c.achar('tiago.moreira')).toMatchObject({ senha, senhaProvisoria: true });
  c.abrirNosDadosDeExemplo(c.achar('tiago.moreira'));
  expect(c.achar('tiago.moreira').senhaProvisoria).toBe(false);
  expect((await c.buscar('tiago.moreira'))?.ultimoAcesso).toBe('2026-12-26T14:32');
});

it('recusa dados inválidos ou repetidos sem salvar', async () => {
  await expect(c.servico.criarUsuario({ ...NOVO, usuario: 'joana.melo' }, c.helena)).rejects.toThrow('Joana Melo');
  await expect(c.servico.criarUsuario({ ...NOVO, nome: '' }, c.helena)).rejects.toThrow('nome completo');
  expect(c.sessao.usuarios).toHaveLength(5);
});

it('gera uma senha nova e a antiga deixa de valer', async () => {
  const { senha } = await c.servico.gerarNovaSenha(IDS_FICTICIOS.joana, c.helena);
  expect(c.achar('joana.melo')).toMatchObject({ senha, senhaProvisoria: true });
  expect(JSON.stringify(c.sessao.acoesEmUsuarios)).not.toContain(senha);
});

it('desativa quem ia assumir o turno e reativa com outra senha', async () => {
  await c.servico.desativarUsuario(IDS_FICTICIOS.joana, c.helena);
  expect(await c.buscar('joana.melo')).toMatchObject({ ativo: false, desativacao: { por: 'Helena Prado' } });
  expect(c.sessao.turno).toMatchObject({ porteiro: 'Marcos Ribeiro', proximoPorteiro: null });

  const { senha } = await c.servico.reativarUsuario(IDS_FICTICIOS.joana, c.helena);
  expect(await c.buscar('joana.melo')).toMatchObject({ ativo: true, desativacao: null });
  expect(c.achar('joana.melo')).toMatchObject({ senha, senhaProvisoria: true });
});

it('passa o turno adiante quando desativa quem está nele', async () => {
  await c.servico.desativarUsuario(IDS_FICTICIOS.marcos, c.helena);
  expect(c.sessao.turno).toMatchObject({ idPorteiro: IDS_FICTICIOS.joana, porteiro: 'Joana Melo', proximoPorteiro: null });
  expect(c.sessao.turnosPassados).toMatchObject([{ por: 'Helena Prado' }]);
});

it('entrega o turno ao próximo porteiro que entrar, se ninguém ficou nele', async () => {
  await c.servico.desativarUsuario(IDS_FICTICIOS.joana, c.helena);
  await c.servico.desativarUsuario(IDS_FICTICIOS.marcos, c.helena);
  c.abrirNosDadosDeExemplo(c.achar('antonio.farias'));
  expect(c.sessao.turno).toMatchObject({ idPorteiro: IDS_FICTICIOS.antonio, porteiro: 'Antônio Farias' });
});

it('não deixa ninguém desativar a si mesmo nem mudar o próprio perfil', async () => {
  await expect(c.servico.desativarUsuario(IDS_FICTICIOS.helena, c.helena)).rejects.toThrow('próprio acesso');
  const dados = { nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'PORTEIRO' as const, turno: null };
  await expect(c.servico.editarUsuario(IDS_FICTICIOS.helena, dados, c.helena)).rejects.toThrow('próprio perfil');
});

it('leva o nome novo para o turno e para o Registro de ações', async () => {
  const dados = { nome: 'Marcos Ribeiro Sá', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO' as const, turno: '06h às 18h' };
  await c.servico.editarUsuario(IDS_FICTICIOS.marcos, dados, c.helena);
  expect(c.sessao.turno.porteiro).toBe('Marcos Ribeiro Sá');

  const { buscarRegistroDeAcoes } = await import('./registroDeAcoesService');
  const { acoes, usuarios } = await buscarRegistroDeAcoes({ inicio: '2026-12-26', fim: '2026-12-26' }, c.helena);
  const autores = new Set(acoes.map(({ por }) => por));
  expect(autores).toContain('Marcos Ribeiro Sá');
  expect(autores).not.toContain('Marcos Ribeiro');
  expect(usuarios.map(({ nome }) => nome)).toContain('Marcos Ribeiro Sá');
  expect(acoes).toContainEqual(expect.objectContaining({ descricao: 'Editou o usuário de', alvo: 'Marcos Ribeiro Sá' }));
});
