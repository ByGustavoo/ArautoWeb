import { beforeEach, expect, it, vi } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import type { UsuarioDoSistemaResponseDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

const NOVO = { nome: 'Tiago Moreira', perfil: 'PORTEIRO' as const, turno: null };

async function montar() {
  vi.resetModules();
  const { REGISTROS_DA_SESSAO: sessao } = await import('@/mocks/registros');
  const { abrirSessao } = await import('./sessaoService');
  const servico = await import('./usuariosService');
  const achar = (nome: string) => {
    const encontrado = sessao.usuarios.find((candidato) => candidato.nome === nome);
    if (!encontrado) throw new Error(`Falta ${nome}`);
    return encontrado;
  };
  const helena: UsuarioResponseDTO = achar('Helena Prado');
  const buscar = async (nome: string): Promise<UsuarioDoSistemaResponseDTO | undefined> =>
    (await servico.buscarUsuarios(helena)).usuarios.find((candidato) => candidato.nome === nome);
  const ultimaAcao = () => sessao.acoesEmUsuarios.at(-1);
  return { sessao, servico, abrirSessao, achar, helena, buscar, ultimaAcao };
}

let c: Awaited<ReturnType<typeof montar>>;

beforeEach(async () => {
  c = await montar();
});

it('só atende o síndico', async () => {
  const marcos = c.achar('Marcos Ribeiro');
  const tentativas = [
    c.servico.buscarUsuarios(marcos),
    c.servico.criarUsuario(NOVO, marcos),
    c.servico.editarUsuario(IDS_FICTICIOS.joana, NOVO, marcos),
    c.servico.desativarUsuario(IDS_FICTICIOS.joana, marcos),
    c.servico.reativarUsuario(IDS_FICTICIOS.otto, marcos),
  ];
  for (const resposta of await Promise.allSettled(tentativas)) expect(resposta.status).toBe('rejected');
  expect(c.sessao.usuarios).toHaveLength(5);
});

it('lista com o síndico primeiro e os desativados no fim', async () => {
  const { usuarios } = await c.servico.buscarUsuarios(c.helena);
  expect(usuarios.map(({ nome }) => nome)).toEqual([
    'Helena Prado',
    'Marcos Ribeiro',
    'Joana Melo',
    'Antônio Farias',
    'Otto Lins',
  ]);
});

it('cria, anota no registro e a pessoa já pode entrar', async () => {
  const criado = await c.servico.criarUsuario(NOVO, c.helena);
  expect(criado).toMatchObject({ nome: 'Tiago Moreira', ativo: true, cargo: 'Porteiro', ultimoAcesso: null });
  expect(c.ultimaAcao()).toMatchObject({ acao: 'Criou o usuário de', alvo: 'Tiago Moreira', por: 'Helena Prado' });

  await c.abrirSessao(criado.id);
  expect((await c.buscar('Tiago Moreira'))?.ultimoAcesso).toBe('2026-12-26T14:32');
});

it('recusa dados inválidos ou repetidos sem salvar', async () => {
  await expect(c.servico.criarUsuario({ ...NOVO, nome: 'joana melo' }, c.helena)).rejects.toThrow('Já existe alguém');
  await expect(c.servico.criarUsuario({ ...NOVO, nome: '' }, c.helena)).rejects.toThrow('nome completo');
  expect(c.sessao.usuarios).toHaveLength(5);
});

it('desativa e reativa, e quem está desativado não entra', async () => {
  await c.servico.desativarUsuario(IDS_FICTICIOS.joana, c.helena);
  expect(await c.buscar('Joana Melo')).toMatchObject({ ativo: false, desativacao: { por: 'Helena Prado' } });
  expect(c.sessao.turno).toMatchObject({ porteiro: 'Marcos Ribeiro' });
  await expect(c.abrirSessao(IDS_FICTICIOS.joana)).rejects.toThrow('não pode mais entrar');

  await c.servico.reativarUsuario(IDS_FICTICIOS.joana, c.helena);
  expect(await c.buscar('Joana Melo')).toMatchObject({ ativo: true, desativacao: null });
  expect(await c.abrirSessao(IDS_FICTICIOS.joana)).toMatchObject({ nome: 'Joana Melo' });
});

it('deixa a portaria vazia quando desativa ou promove quem está nela, e o próximo porteiro assume', async () => {
  await c.servico.desativarUsuario(IDS_FICTICIOS.marcos, c.helena);
  expect(c.sessao.turno).toBeNull();
  await c.abrirSessao(IDS_FICTICIOS.antonio);
  expect(c.sessao.turno).toMatchObject({ idPorteiro: IDS_FICTICIOS.antonio, porteiro: 'Antônio Farias' });

  const dados = { nome: 'Antônio Farias', perfil: 'SINDICO' as const, turno: null };
  await c.servico.editarUsuario(IDS_FICTICIOS.antonio, dados, c.helena);
  expect(c.sessao.turno).toBeNull();
});

it('não deixa ninguém desativar a si mesmo nem mudar o próprio perfil', async () => {
  await expect(c.servico.desativarUsuario(IDS_FICTICIOS.helena, c.helena)).rejects.toThrow('próprio acesso');
  const dados = { nome: 'Helena Prado', perfil: 'PORTEIRO' as const, turno: null };
  await expect(c.servico.editarUsuario(IDS_FICTICIOS.helena, dados, c.helena)).rejects.toThrow('próprio perfil');
});

it('leva o nome novo para o turno e para o Registro de ações', async () => {
  const dados = { nome: 'Marcos Ribeiro Sá', perfil: 'PORTEIRO' as const, turno: '06h às 18h' };
  await c.servico.editarUsuario(IDS_FICTICIOS.marcos, dados, c.helena);
  expect(c.sessao.turno?.porteiro).toBe('Marcos Ribeiro Sá');

  const { buscarRegistroDeAcoes } = await import('./registroDeAcoesService');
  const { acoes, usuarios } = await buscarRegistroDeAcoes({ inicio: '2026-12-26', fim: '2026-12-26' }, c.helena);
  const autores = new Set(acoes.map(({ por }) => por));
  expect(autores).toContain('Marcos Ribeiro Sá');
  expect(autores).not.toContain('Marcos Ribeiro');
  expect(usuarios.map(({ nome }) => nome)).toContain('Marcos Ribeiro Sá');
  expect(acoes).toContainEqual(expect.objectContaining({ descricao: 'Editou o usuário de', alvo: 'Marcos Ribeiro Sá' }));
});
