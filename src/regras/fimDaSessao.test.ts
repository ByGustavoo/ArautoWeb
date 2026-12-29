import { describe, expect, it } from 'vitest';
import { motivoDoFimDaSessao } from './fimDaSessao';

const MINUTO = 60_000;
const HORA = 60 * MINUTO;

describe('motivoDoFimDaSessao', () => {
  it('conta o tempo sem uso do síndico', () => {
    const uso = { abertaEm: 0, ultimoUsoEm: 5 * HORA };

    expect(motivoDoFimDaSessao('SINDICO', uso, 5 * HORA + 30 * MINUTO)).toBe('Foram 30 minutos sem uso.');
    expect(motivoDoFimDaSessao('SINDICO', uso, 5 * HORA + 10 * MINUTO)).toBeNull();
  });

  it('conta as horas desde a entrada do porteiro, mesmo com uso recente', () => {
    const uso = { abertaEm: 0, ultimoUsoEm: 12 * HORA };

    expect(motivoDoFimDaSessao('PORTEIRO', uso, 12 * HORA)).toBe('Foram 12 horas desde que você entrou.');
  });

  it('não inventa o motivo quando o porteiro sai antes da hora, mesmo parado', () => {
    expect(motivoDoFimDaSessao('PORTEIRO', { abertaEm: 0, ultimoUsoEm: 0 }, 3 * HORA)).toBeNull();
  });
});
