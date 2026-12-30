import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import { Osso } from '@/components/ui/Esqueleto';
import { ehBuscaPorPlaca } from '@/regras/buscaDePessoas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import { NOME_PENDENTE } from './pessoaNova';
import { SeloDeStatus } from './SeloDeStatus';
import styles from './ListaDePessoas.module.css';

const LINHAS_CARREGANDO = 3;

interface ListaDePessoasProps {
  busca: string;
  encontrou: boolean;
  pessoas: PessoaConsultadaResponseDTO[];
  idEscolhida: string;
  aoEscolher: (id: string) => void;
  aoDizerQueNaoEstaNaLista: (() => void) | null;
}

function titular(busca: string, encontrou: boolean, total: number): [titulo: string, texto: string] {
  if (encontrou) {
    return [`${total} ${total === 1 ? 'pessoa' : 'pessoas'} com “${busca}”`, 'Confira quem está no portão'];
  }
  const titulo = ehBuscaPorPlaca(busca) ? 'Ninguém com essa placa' : 'Ninguém com esse nome';
  return [titulo, total > 1 ? 'Confira os parecidos' : 'Faça o cadastro rápido'];
}

function descreverPessoa({ nome, status, destino, placa }: PessoaConsultadaResponseDTO): string {
  if (status === 'NOVO' && !destino) return nome === NOME_PENDENTE ? (placa ?? 'Sem cadastro') : 'Pessoa nova';
  return [destino && formatarUnidade(destino.unidade), placa].filter(Boolean).join(', ') || 'Sem unidade';
}

export function ListaDePessoas({
  busca,
  encontrou,
  pessoas,
  idEscolhida,
  aoEscolher,
  aoDizerQueNaoEstaNaLista,
}: ListaDePessoasProps) {
  const [titulo, texto] = titular(busca, encontrou, pessoas.length);

  return (
    <section className={styles.cartao}>
      <header className={styles.topo}>
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </header>
      <ul className={styles.lista}>
        {pessoas.map((pessoa) => (
          <li key={pessoa.id}>
            <button
              type="button"
              className={styles.pessoa}
              aria-current={pessoa.id === idEscolhida || undefined}
              onClick={() => aoEscolher(pessoa.id)}
            >
              <span className={styles.texto}>
                <span className={styles.nome}>{pessoa.nome}</span>
                <span className={styles.detalhe}>{descreverPessoa(pessoa)}</span>
              </span>
              <SeloDeStatus status={pessoa.status} />
            </button>
          </li>
        ))}
      </ul>
      {aoDizerQueNaoEstaNaLista ? (
        <button type="button" className={styles.nenhuma} onClick={aoDizerQueNaoEstaNaLista}>
          Não é nenhuma dessas pessoas
        </button>
      ) : null}
    </section>
  );
}

export function PessoasDaBuscaCarregando({ busca }: { busca: string }) {
  return (
    <section className={styles.cartao}>
      <header className={styles.topo}>
        <h2>Procurando “{busca}”</h2>
        <p>
          <Osso largura={170} />
        </p>
      </header>
      <ul className={styles.lista}>
        {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
          <li key={linha}>
            <div className={styles.pessoa}>
              <span className={styles.texto}>
                <span className={styles.nome}>
                  <Osso largura={variar(linha, 78, 118)} />
                </span>
                <span className={styles.detalhe}>
                  <Osso largura={variar(linha + 2, 48, 116)} />
                </span>
              </span>
              <Osso largura={variar(linha, 92, 118)} altura={28} />
            </div>
          </li>
        ))}
      </ul>
      <p className={styles.nenhumaCarregando}>
        <Osso largura={190} />
      </p>
    </section>
  );
}
