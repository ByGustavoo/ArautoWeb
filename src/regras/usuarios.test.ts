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
  descreverSaidaDaPortaria,
  lerUsuario,
  mascararHora,
  mudouUsuario,
  prepararUsuario,
  validarUsuario,
} from './usuarios';

const AGORA = '2026-12-26T14:32';
const JOANA: UsuarioResponseDTO = {
  id: IDS_FICTICIOS.joana,
  nome: 'Joana Melo',
  perfil: 'PORTEIRO',
  cargo: 'Porteira',
  turno: '18h às 06h',
};
const TIAGO = { ...USUARIO_VAZIO, nome: 'Tiago Moreira' };
const TURNO = { idPorteiro: IDS_FICTICIOS.marcos, porteiro: 'Marcos Ribeiro', inicio: '2026-12-26T06:00' };

describe('validarUsuario', () => {
  const erros = (mudanca: Partial<typeof TIAGO>, id: string | null = null) =>
    validarUsuario({ ...TIAGO, ...mudanca }, [{ ...JOANA, nomesAnteriores: ['Joana Prates'] }], id);

  it('aceita um cadastro completo e aponta o que falta', () => {
    expect(erros({})).toEqual({});
    expect(erros({ nome: '  ' })).toEqual({ nome: 'Informe o nome completo.' });
    expect(erros({ nome: 'Tiago' }).nome).toBe('Informe também o sobrenome.');
  });

  it('só aceita letras no nome, com acento, hífen, apóstrofo e ponto', () => {
    for (const nome of ['5s4ee54456re Tyuufty', 'Tiago M0reira', 'Tiago @Moreira', 'Tiago_Moreira Lima']) {
      expect(erros({ nome }).nome).toBe('Use só letras no nome.');
    }
    for (const nome of ['José Antônio', "Ana-Clara D'Ávila", 'Luiz D’Ávila', 'Tiago M. Moreira Jr.']) {
      expect(erros({ nome })).toEqual({});
    }
    expect(erros({ nome: 'Tiago -' }).nome).toBe('Informe também o sobrenome.');
  });

  it('não repete nome, atual ou antigo, mas aceita o da própria pessoa', () => {
    expect(erros({ nome: 'joana melo' }).nome).toBe('Já existe alguém com este nome.');
    expect(erros({ nome: 'Joana Prates' }).nome).toBe('Já existe alguém com este nome.');
    expect(erros({ nome: 'Joana Melo' }, IDS_FICTICIOS.joana)).toEqual({});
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

  it('avisa quando a pessoa está na portaria', () => {
    const marcos = { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro' };
    expect(descreverSaidaDaPortaria(marcos, TURNO)).toBe('Marcos está na portaria agora. Combine quem fica no lugar.');
    expect(descreverSaidaDaPortaria(JOANA, TURNO)).toBeNull();
    expect(descreverSaidaDaPortaria(marcos, null)).toBeNull();
  });
});
