import type { PrepararSistemaRequestDTO } from '@/types/dto/sessao';
import { capitalizarNome } from '@/utils/capitalizarNome';
import { mesmoNome } from '@/utils/mesmaPessoa';
import { limparNomeDoCondominio, validarNomeDoCondominio } from './condominio';
import { validarNomeDaPessoa } from './usuarios';

export function validarNomes(nomes: readonly string[], jaUsados: readonly string[]): (string | null)[] {
  const ninguem = nomes.every((nome) => !nome.trim());
  return nomes.map((nome, indice) => {
    const limpo = nome.trim();
    if (!limpo) return ninguem && indice === 0 ? validarNomeDaPessoa(nome) : null;
    const repetido = [...jaUsados, ...nomes.slice(0, indice)].some((outro) => mesmoNome(outro.trim(), limpo));
    return validarNomeDaPessoa(nome) ?? (repetido ? 'Este nome já foi colocado.' : null);
  });
}

export function montarPreparacao({ condominio, sindicos, porteiros }: PrepararSistemaRequestDTO): PrepararSistemaRequestDTO {
  const arrumar = (nomes: string[]) => nomes.filter((nome) => nome.trim()).map(capitalizarNome);
  const nome = limparNomeDoCondominio(condominio);
  return {
    condominio: nome.charAt(0).toUpperCase() + nome.slice(1),
    sindicos: arrumar(sindicos),
    porteiros: arrumar(porteiros),
  };
}

export function conferirPreparacao({ condominio, sindicos, porteiros }: PrepararSistemaRequestDTO): string | null {
  if (sindicos.length === 0) return 'Informe pelo menos um síndico.';
  if (porteiros.length === 0) return 'Informe pelo menos um porteiro.';
  const erros = [validarNomeDoCondominio(condominio), ...validarNomes([...sindicos, ...porteiros], [])];
  return erros.find((erro) => erro !== null) ?? null;
}
