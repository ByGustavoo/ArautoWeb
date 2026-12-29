import { sugerirRamal } from '@/regras/unidades';
import type { UnidadeResponseDTO, VeiculoResponseDTO } from '@/types/dto/consulta';
import type { Unidade } from '@/types/unidade';
import { chaveDaUnidade } from '@/utils/chaveDaUnidade';

const BLOCOS = ['A', 'B', 'C'];
const ANDARES = 7;
const APARTAMENTOS_POR_ANDAR = 6;
const CASAS = 12;

const MORADORES_CONHECIDOS: Record<string, string[]> = {
  'a-101': ['Olívia Ramos', 'Jorge Ramos'],
  'a-102': ['Célia Barros', 'Nilton Barros', 'Bia Barros'],
  'a-103': ['Davi Fontes'],
  'a-104': [],
  'a-105': ['Cecília Nunes', 'Otto Nunes', 'Clara Nunes', 'Ravi Nunes'],
  'a-106': ['Hélio Matos', 'Dora Matos'],
  'a-201': ['Priscila Góes', 'Ciro Góes'],
  'a-202': ['Samir Haddad', 'Leila Haddad', 'Omar Haddad', 'Nadir Haddad', 'Zaira Haddad'],
  'a-203': ['Eunice Rocha'],
  'a-204': ['Tomás Vidal', 'Iara Vidal', 'Gael Vidal'],
  'a-205': ['Lara Pires', 'Otelo Pires'],
  'a-206': ['Bento Aguiar', 'Sílvia Aguiar'],
  'a-306': ['Júlio Amaral', 'Vânia Amaral'],
  'a-405': ['Denise Lessa', 'Patrícia Lessa'],
  'a-503': ['Lúcia Neri', 'Caio Neri'],
  'a-602': ['Elisa Prates', 'Hugo Prates', 'Noa Prates', 'Alma Prates'],
  'b-101': ['Marta Siqueira'],
  'b-304': ['Renata Dias', 'Pedro Dias', 'Alice Dias'],
  'b-506': ['Artur Gomes', 'Nina Gomes'],
  'b-603': ['Leandra Pires'],
  'b-702': ['Rui Teixeira', 'Elza Teixeira'],
  'c-105': ['Milena Castro', 'Igor Castro'],
  'c-201': ['Regina Vasques', 'Sérgio Vasques'],
  'c-303': ['Bianca Leal', 'Saulo Leal', 'Íris Leal'],
  'c-304': ['Edson Falcone', 'Lia Falcone'],
  'c-402': ['Nádia Porto'],
  'c-604': ['Fernanda Lopes', 'Bruno Lopes', 'Sofia Lopes'],
  'c-703': ['Mariana Teles', 'Hugo Teles'],
  'casa-03': ['Hugo Sales', 'Inês Sales'],
  'casa-08': ['Ivo Sampaio', 'Teresa Sampaio', 'Luca Sampaio'],
};

const VEICULOS_CONHECIDOS: Record<string, VeiculoResponseDTO[]> = {
  'a-102': [{ modelo: 'Fiat Argo', cor: 'branco', placa: 'RTB5C20' }],
  'b-304': [{ modelo: 'Honda HR-V', cor: 'prata', placa: 'QNX3C58' }],
  'c-201': [{ modelo: 'Toyota Corolla', cor: 'preto', placa: 'FZK-9012' }],
  'casa-08': [
    { modelo: 'Jeep Compass', cor: 'cinza', placa: 'SGP4D71' },
    { modelo: 'Volkswagen Polo', cor: 'azul', placa: 'GKM-4478' },
  ],
};

const VEICULOS_NO_BLOCO_A = [1, 1, 0, 0, 2, 1, 1, 2, 0, 1, 1, 1];
const MODELOS = [
  { modelo: 'Chevrolet Onix', cor: 'prata' },
  { modelo: 'Hyundai HB20', cor: 'branco' },
  { modelo: 'Renault Kwid', cor: 'vermelho' },
  { modelo: 'Fiat Pulse', cor: 'cinza' },
  { modelo: 'Nissan Kicks', cor: 'azul' },
  { modelo: 'Volkswagen Nivus', cor: 'preto' },
  { modelo: 'Toyota Yaris', cor: 'prata' },
];
const LETRAS = 'BCDFGHJKLMNPQRSTVWXYZ';

const VAGAS_CONHECIDAS: Record<string, string[]> = { 'b-304': ['47', '48'] };

const NOMES = ['Adriana', 'Caetano', 'Débora', 'Emílio', 'Flávia', 'Gilberto', 'Heitor', 'Ingrid', 'Joel', 'Kelly', 'Murilo', 'Noemi', 'Raul', 'Simone', 'Téo', 'Úrsula', 'Vítor', 'Yara', 'Zélia'];
const SOBRENOMES = ['Abreu', 'Brandão', 'Campos', 'Duarte', 'Esteves', 'Franco', 'Guerra', 'Henriques', 'Jardim', 'Klein', 'Lacerda', 'Moura', 'Novaes'];

const TODAS: Unidade[] = [
  ...BLOCOS.flatMap((bloco) =>
    Array.from({ length: ANDARES * APARTAMENTOS_POR_ANDAR }, (_, indice) => ({
      bloco,
      apartamento: `${Math.floor(indice / APARTAMENTOS_POR_ANDAR) + 1}0${(indice % APARTAMENTOS_POR_ANDAR) + 1}`,
    })),
  ),
  ...Array.from({ length: CASAS }, (_, indice) => ({ casa: String(indice + 1).padStart(2, '0') })),
];

function moradoresInventados(indice: number): string[] {
  const sobrenome = SOBRENOMES[(indice * 5) % SOBRENOMES.length];
  return Array.from({ length: 1 + (indice % 4) }, (_, posicao) => `${NOMES[(indice * 7 + posicao * 3) % NOMES.length]} ${sobrenome}`);
}

function telefoneInventado(ramal: string, posicao: number): string {
  return `(11) 90000-${String((Number(ramal) + posicao * 738) % 10_000).padStart(4, '0')}`;
}

function letra(posicao: number): string {
  return LETRAS.charAt(posicao % LETRAS.length);
}

function veiculosInventados(indice: number, total: number): VeiculoResponseDTO[] {
  return Array.from({ length: total }, (_, posicao) => {
    const numero = String((indice * 7 + posicao * 43) % 100).padStart(2, '0');
    return {
      ...(MODELOS[(indice * 3 + posicao * 2) % MODELOS.length] ?? { modelo: '', cor: '' }),
      placa: `U${letra(indice)}${letra(indice * 5 + posicao)}${(indice + posicao) % 10}${letra(indice * 11)}${numero}`,
    };
  });
}

export const UNIDADES: readonly UnidadeResponseDTO[] = TODAS.map((unidade, indice) => {
  const chave = chaveDaUnidade(unidade);
  const ramal = sugerirRamal(unidade);
  return {
    unidade,
    ramal,
    moradores: (MORADORES_CONHECIDOS[chave] ?? moradoresInventados(indice)).map((nome, posicao) => ({
      nome,
      telefone: telefoneInventado(ramal, posicao),
      titular: posicao === 0,
    })),
    veiculos: VEICULOS_CONHECIDOS[chave] ?? veiculosInventados(indice, VEICULOS_NO_BLOCO_A[indice] ?? indice % 3),
    vagas: VAGAS_CONHECIDAS[chave] ?? ['casa' in unidade ? 'Na garagem da casa' : String(indice + 101)],
  };
});

export function acharUnidade(
  unidade: Unidade | null,
  unidades: readonly UnidadeResponseDTO[] = UNIDADES,
): UnidadeResponseDTO | null {
  if (!unidade) return null;
  const chave = chaveDaUnidade(unidade);
  return unidades.find((candidata) => chaveDaUnidade(candidata.unidade) === chave) ?? null;
}
