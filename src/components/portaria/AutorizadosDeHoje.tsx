import { LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { caminhoDoRegistroAutorizado } from '@/routes/caminhos';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import { AvisoDaLista } from './EstadosDaLista';
import styles from './ListasDaPortaria.module.css';

const LINHAS_CARREGANDO = 4;

function resumir(aguardando: number, entraram: number): string {
  return `${aguardando} ${aguardando === 1 ? 'vai' : 'vão'} chegar, ${entraram} já ${entraram === 1 ? 'entrou' : 'entraram'}`;
}

export function AutorizadosDeHoje({ autorizacoes }: { autorizacoes: AutorizacaoResponseDTO[] | undefined }) {
  const navegar = useNavigate();
  const aguardando = autorizacoes?.filter(({ entrouEm }) => !entrouEm);

  return (
    <Cartao
      titulo="Esperados hoje"
      complemento={
        autorizacoes?.length && aguardando
          ? resumir(aguardando.length, autorizacoes.length - aguardando.length)
          : autorizacoes
            ? null
            : <Osso largura={150} />
      }
    >
      {!aguardando ? <LinhasCarregando /> : null}
      {aguardando?.length === 0 ? (
        <AvisoDaLista
          titulo={autorizacoes?.length ? 'Todos os esperados já entraram' : 'Ninguém é esperado hoje'}
          texto="Quando um morador avisar de uma visita, ela aparece aqui."
        />
      ) : null}
      {aguardando?.length ? (
        <ul className={styles.autorizados}>
          {aguardando.map(({ id, nome, unidade, validade }) => (
            <li key={id} className={styles.linha}>
              <span className={styles.pessoa}>
                <span className={styles.nome}>{nome}</span>
                <span className={styles.detalhe}>
                  {formatarUnidade(unidade)}, {descreverValidade(validade, AGORA_FICTICIO)}
                </span>
              </span>
              <Botao
                variante="secondary"
                tamanho="sm"
                icone={LogIn}
                aria-label={`Registrar a entrada de ${nome}`}
                onClick={() => navegar(caminhoDoRegistroAutorizado(id))}
              >
                Chegou
              </Botao>
            </li>
          ))}
        </ul>
      ) : null}
    </Cartao>
  );
}

function LinhasCarregando() {
  return (
    <Esqueleto>
      <ul className={styles.autorizados}>
        {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
          <li key={linha} className={styles.linha}>
            <span className={styles.pessoa}>
              <span className={styles.nome}>
                <Osso largura={variar(linha, 92, 136)} />
              </span>
              <span className={styles.detalhe}>
                <Osso largura={variar(linha + 3, 104, 168)} />
              </span>
            </span>
            <Osso largura={104} altura={32} />
          </li>
        ))}
      </ul>
    </Esqueleto>
  );
}
