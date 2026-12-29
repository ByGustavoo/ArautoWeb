import { describe, expect, it } from 'vitest';
import { IDS_FICTICIOS } from '@/mocks/usuarios';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import {
  USUARIO_VAZIO,
  cargoDo,
  completarHora,
  contarUsuarios,
  descreverAcesso,
  descreverOrigem,
  descreverSaidaDoTurno,
  gerarSenha,
  lerUsuario,
  mascararHora,
  mudouUsuario,
  prepararUsuario,
  sugerirUsuario,
  validarNovaSenha,
  validarUsuario,
} from './usuarios';

const AGORA = '2026-12-26T14:32';
const JOANA: UsuarioResponseDTO = {
  id: IDS_FICTICIOS.joana,
  nome: 'Joana Melo',
  usuario: 'joana.melo',
  perfil: 'PORTEIRO',
  cargo: 'Porteira',
  turno: '18h às 06h',
};
const TIAGO = { ...USUARIO_VAZIO, nome: 'Tiago Moreira', usuario: 'tiago.moreira' };
const TURNO = { idPorteiro: IDS_FICTICIOS.marcos, porteiro: 'Marcos Ribeiro', inicio: '2026-12-26T06:00', fim: '2026-12-26T18:00', proximoPorteiro: 'Joana Melo' };

describe('validarUsuario', () => {
  const erros = (mudanca: Partial<typeof TIAGO>, id: string | null = null) =>
    validarUsuario({ ...TIAGO, ...mudanca }, [{ ...JOANA, nomesAnteriores: ['Joana Prates'] }], id);

  it('aceita um cadastro completo e aponta o que falta', () => {
    expect(erros({})).toEqual({});
    expect(erros({ nome: '  ', usuario: ' ' })).toEqual({
      nome: 'Informe o nome completo.',
      usuario: 'Informe o usuário.',
    });
    expect(erros({ nome: 'Tiago' }).nome).toBe('Informe também o sobrenome.');
  });

  it('não repete usuário nem nome, atual ou antigo, mas aceita os da própria pessoa', () => {
    expect(erros({ usuario: ' Joana.Melo ' }).usuario).toBe('Já é de Joana Melo');
    expect(erros({ nome: 'joana melo' }).nome).toBe('Já existe alguém com este nome.');
    expect(erros({ nome: 'Joana Prates' }).nome).toBe('Já existe alguém com este nome.');
    expect(erros({ nome: 'Joana Melo', usuario: 'joana.melo' }, IDS_FICTICIOS.joana)).toEqual({});
  });

  it('confere o formato e o tamanho do usuário', () => {
    for (const usuario of ['joão', 'tiago moreira', '.tiago', 'tiago.', 'tiago..m']) {
      expect(erros({ usuario }).usuario).toBe('Use letras sem acento, números e ponto.');
    }
    expect(erros({ usuario: 'ab' }).usuario).toBe('Use pelo menos 3 letras.');
    expect(erros({ usuario: 'a'.repeat(41) }).usuario).toBe('Use até 40 letras.');
  });

  it('só exige as horas em outro horário, e só do porteiro', () => {
    expect(erros({ turno: 'OUTRO' })).toEqual({ inicio: 'Use o formato 07:00.', fim: 'Use o formato 15:00.' });
    expect(erros({ turno: 'OUTRO', inicio: '24:00', fim: '15:00' })).toEqual({ inicio: 'Use o formato 07:00.' });
    expect(erros({ turno: 'OUTRO', inicio: '07:00', fim: '07:00' }).fim).toBe('Use uma hora diferente do início.');
    expect(erros({ turno: 'OUTRO', inicio: '7', fim: '15' })).toEqual({});
    expect(erros({ turno: 'OUTRO', perfil: 'SINDICO' })).toEqual({});
  });
});

describe('formulário', () => {
  it('sugere o usuário pelo primeiro e pelo último nome', () => {
    expect(sugerirUsuario('Tiago Moreira')).toBe('tiago.moreira');
    expect(sugerirUsuario(" João da Conceição D'Ávila ")).toBe('joao.davila');
    expect(sugerirUsuario('Tiago')).toBe('tiago');
    expect(sugerirUsuario('  ')).toBe('');
  });

  it('ajusta a hora enquanto a pessoa digita', () => {
    expect(['0', '07', '073', '07:30', '07305'].map(mascararHora)).toEqual(['0', '07', '07:3', '07:30', '07:30']);
    expect(['7', '15', '07:30'].map(completarHora)).toEqual(['07:00', '15:00', '07:30']);
  });

  it('lê e grava o mesmo turno, pronto ou não', () => {
    for (const turno of [null, '06h às 18h', '18h às 06h', '07h às 15h', '07h30 às 15h']) {
      expect(prepararUsuario(lerUsuario({ ...JOANA, turno })).turno).toBe(turno);
    }
    expect(prepararUsuario({ ...lerUsuario(JOANA), perfil: 'SINDICO' }).turno).toBeNull();
    expect(prepararUsuario({ ...TIAGO, turno: 'OUTRO', inicio: '7', fim: '15:30' }).turno).toBe('07h às 15h30');
  });

  it('percebe só mudanças de verdade', () => {
    expect(mudouUsuario({ ...lerUsuario(JOANA), nome: ' joana melo ' }, JOANA)).toBe(false);
    expect(mudouUsuario({ ...lerUsuario(JOANA), turno: 'SEM_HORARIO' }, JOANA)).toBe(true);
  });
});

describe('descrições', () => {
  it('conta ativos e desativados', () => {
    const [ativo, desativado] = [{ ativo: true }, { ativo: false }];
    expect(contarUsuarios([ativo, ativo, desativado])).toBe('2 ativos e 1 desativado');
    expect(contarUsuarios([ativo])).toBe('1 ativo');
    expect(contarUsuarios([ativo, desativado, desativado])).toBe('1 ativo e 2 desativados');
  });

  it('diz quando foi o último acesso', () => {
    const acessos = [null, AGORA, '2026-12-26T05:52', '2026-12-25T20:14', '2026-09-30T17:58'];
    expect(acessos.map((acesso) => descreverAcesso(acesso, AGORA))).toEqual([
      'ainda não entrou',
      'agora',
      'hoje, 05:52',
      'ontem, 20:14',
      '30/09/2026',
    ]);
  });

  it('diz quem cadastrou ou desativou', () => {
    const cadastro = { por: 'Helena Prado', em: '2026-03-02T09:20' };
    expect(descreverOrigem({ cadastro, desativacao: null }, AGORA)).toBe('Cadastro feito por Helena Prado em 02/03/2026');
    expect(descreverOrigem({ cadastro: { ...cadastro, em: AGORA }, desativacao: null }, AGORA)).toBe(
      'Cadastro feito por Helena Prado hoje às 14:32',
    );
    expect(descreverOrigem({ cadastro, desativacao: { por: 'Helena Prado', em: '2026-09-30T18:20' } }, AGORA)).toBe(
      'Acesso desativado por Helena Prado em 30/09/2026',
    );
  });

  it('mantém o cargo como a pessoa já é tratada', () => {
    expect([cargoDo('SINDICO'), cargoDo('SINDICO', 'Porteira'), cargoDo('PORTEIRO', 'Síndico')]).toEqual([
      'Síndico',
      'Síndica',
      'Porteiro',
    ]);
  });

  it('avisa quando a pessoa está no turno ou assume o próximo', () => {
    const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro' };
    expect(descreverSaidaDoTurno(JOANA, TURNO, 'desativar')).toBe(
      'Joana assume o turno hoje, às 18h. Combine quem fica no lugar.',
    );
    expect(descreverSaidaDoTurno(marcos, TURNO, 'salvar')).toBe(
      'Marcos está no turno até as 18h. Ao salvar, Joana Melo assume agora.',
    );
    expect(descreverSaidaDoTurno(marcos, { ...TURNO, proximoPorteiro: null }, 'desativar')).toBe(
      'Marcos está no turno até as 18h. Combine quem fica no lugar.',
    );
    expect(descreverSaidaDoTurno({ id: IDS_FICTICIOS.antonio, nome: 'Antônio Farias' }, TURNO, 'desativar')).toBeNull();
  });
});

describe('senhas', () => {
  it('gera uma senha provisória que passa do tamanho mínimo', () => {
    expect(gerarSenha(() => 0)).toBe('portao-0000');
    expect(gerarSenha((limite) => limite - 1)).toBe('vento-9999');
    expect(gerarSenha(() => 8).length).toBeGreaterThanOrEqual(8);
  });

  it('confere a senha nova', () => {
    const validar = (novaSenha: string, repetida = novaSenha) => validarNovaSenha({ novaSenha, repetida }, 'portao-4827');
    expect(validar('')).toEqual({ novaSenha: 'Use pelo menos 8 caracteres.' });
    expect(validar('        ')).toEqual({ novaSenha: 'Use pelo menos 8 caracteres.' });
    expect(validar('a'.repeat(73))).toEqual({ novaSenha: 'Use até 72 caracteres.' });
    expect(validar('portao-4827')).toEqual({ novaSenha: 'Use uma diferente da provisória.' });
    expect(validar('abcdefgh', 'abcdefgi')).toEqual({ repetida: 'As senhas não são iguais.' });
    expect(validar('abcdefgh')).toEqual({});
  });
});
