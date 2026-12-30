import { describe, expect, it } from 'vitest';
import { telasDoPerfil } from '@/constants/navegacao';
import { descreverEndereco, sugerirTela } from './sugestaoDeTela';

const sugerir = (caminho: string, perfil: 'SINDICO' | 'PORTEIRO' = 'SINDICO') =>
  sugerirTela(caminho, telasDoPerfil(perfil))?.rotulo ?? null;

describe('sugerirTela', () => {
  it('encontra a tela apesar de letra trocada, acento, maiúscula ou barra a mais', () => {
    expect(sugerir('/encomendsa')).toBe('Encomendas');
    expect(sugerir('/Relatório')).toBe('Relatórios');
    expect(sugerir('/relat%C3%B3rio')).toBe('Relatórios');
    expect(sugerir('//entrada//')).toBe('Entradas');
  });

  it('reconhece o último trecho de um endereço que mudou de lugar', () => {
    expect(sugerir('/consulta')).toBe('Consulta');
    expect(sugerir('/gestao/usuarios')).toBe('Usuários e senhas');
  });

  it('não sugere ao porteiro uma tela que só o síndico abre', () => {
    expect(sugerir('/dashbord')).toBe('Dashboard');
    expect(sugerir('/dashbord', 'PORTEIRO')).toBeNull();
    expect(sugerir('/relatorios', 'PORTEIRO')).toBeNull();
  });

  it('não sugere nada quando nenhuma tela é parecida', () => {
    expect(sugerir('/xyz')).toBeNull();
    expect(sugerir('/')).toBeNull();
  });
});

describe('descreverEndereco', () => {
  it('mostra os acentos e aceita um endereço malformado', () => {
    expect(descreverEndereco('/relat%C3%B3rio')).toBe('/relatório');
    expect(descreverEndereco('/%E0%A4%A')).toBe('/%E0%A4%A');
  });

  it('encurta um endereço muito longo', () => {
    expect(descreverEndereco(`/${'a'.repeat(200)}`)).toHaveLength(61);
  });
});
