import type { CSSProperties } from 'react';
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
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './ListasDaPortaria.module.css';

const LINHAS_A_VISTA = 4;

const reservarLinhas = (quantas: number) => ({ '--linhas': Math.min(quantas, LINHAS_A_VISTA) }) as CSSProperties;

interface AutorizadosDeHojeProps {
  aguardando: AutorizacaoResponseDTO[];
  entraram: number;
  justo: boolean;
}

export function AutorizadosDeHoje({ aguardando, entraram, justo }: AutorizadosDeHojeProps) {
  const navegar = useNavigate();

  return (
    <Cartao
      className={juntarClasses(styles.cartao, !justo && styles.esticado)}
      titulo="Esperados hoje"
      complemento={entraram ? `${entraram} já ${entraram === 1 ? 'entrou' : 'entraram'}` : null}
    >
      <ul className={styles.autorizados} style={reservarLinhas(aguardando.length)}>
        {aguardando.map(({ id, nome, unidade, validade }) => (
          <li key={id} className={styles.linha}>
            <span className={styles.pessoa}>
              <span className={styles.nome}>{nome}</span>
              <span className={styles.detalhe}>
                {formatarUnidade(unidade)}, {descreverValidade(validade, AGORA_FICTICIO)}
              </span>
            </span>
            <Botao
              className={styles.chegou}
              variante="secondary"
              icone={LogIn}
              aria-label={`Chegou: registrar a entrada de ${nome}`}
              onClick={() => navegar(caminhoDoRegistroAutorizado(id))}
            >
              Chegou
            </Botao>
          </li>
        ))}
      </ul>
    </Cartao>
  );
}

export function AutorizadosCarregando() {
  return (
    <Cartao
      className={juntarClasses(styles.cartao, styles.esticado)}
      titulo="Esperados hoje"
      complemento={<Osso largura={104} />}
    >
      <Esqueleto className={styles.carregando}>
        <ul className={styles.autorizados} style={reservarLinhas(LINHAS_A_VISTA)}>
          {Array.from({ length: LINHAS_A_VISTA }, (_, linha) => (
            <li key={linha} className={styles.linha}>
              <span className={styles.pessoa}>
                <span className={styles.nome}>
                  <Osso largura={variar(linha, 92, 136)} />
                </span>
                <span className={styles.detalhe}>
                  <Osso largura={variar(linha + 3, 104, 168)} />
                </span>
              </span>
              <Osso largura={122} altura={44} />
            </li>
          ))}
        </ul>
      </Esqueleto>
    </Cartao>
  );
}
