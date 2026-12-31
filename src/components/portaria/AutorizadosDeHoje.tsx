import { type CSSProperties, useMemo, useState } from 'react';
import { LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Cartao } from '@/components/ui/Cartao';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { useTemMaisAbaixo } from '@/hooks/useTemMaisAbaixo';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { ordenarPorNome, precisaDeBusca, procurarEsperados } from '@/regras/esperados';
import { caminhoDoRegistroAutorizado } from '@/routes/caminhos';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { AvisoDaLista } from './EstadosDaLista';
import styles from './ListasDaPortaria.module.css';

const LINHAS_A_VISTA = 4;

const reservarLinhas = (quantas: number) =>
  ({
    '--linhas': Math.min(quantas, LINHAS_A_VISTA),
    '--esperados': quantas,
  }) as CSSProperties;

interface AutorizadosDeHojeProps {
  aguardando: AutorizacaoResponseDTO[];
  entraram: number;
  justo: boolean;
}

export function AutorizadosDeHoje({ aguardando, entraram, justo }: AutorizadosDeHojeProps) {
  const navegar = useNavigate();
  const [busca, setBusca] = useState('');
  const emOrdem = useMemo(() => ordenarPorNome(aguardando), [aguardando]);
  const encontrados = procurarEsperados(emOrdem, busca);
  const comBusca = precisaDeBusca(aguardando.length);
  const procurado = busca.trim();
  const { lista, temMais } = useTemMaisAbaixo<HTMLUListElement>(encontrados.at(-1)?.id);

  const procurar = (texto: string) => {
    setBusca(texto);
    lista.current?.scrollTo({ top: 0 });
  };

  return (
    <Cartao
      className={juntarClasses(styles.cartao, !justo && styles.esticado, comBusca && styles.comBusca)}
      titulo="Esperados hoje"
      complemento={
        <>
          <strong className={styles.total}>{aguardando.length}</strong> para chegar
          {entraram ? `, ${entraram} já ${entraram === 1 ? 'entrou' : 'entraram'}` : null}
        </>
      }
    >
      {comBusca ? (
        <>
          <CampoBusca
            className={styles.procurar}
            rotulo="Procurar nesta lista"
            valor={busca}
            limpavel
            aoMudar={procurar}
          />
          <p className={styles.anuncio} role="status">
            {procurado ? `${encontrados.length} de ${aguardando.length} esperados` : ''}
          </p>
        </>
      ) : null}
      {encontrados.length ? (
        <ul
          ref={lista}
          className={juntarClasses(styles.autorizados, temMais && styles.temMais)}
          style={reservarLinhas(aguardando.length)}
        >
          {encontrados.map(({ id, nome, unidade, validade }) => (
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
      ) : (
        <div className={styles.autorizados} style={reservarLinhas(aguardando.length)}>
          <AvisoDaLista
            titulo={`Ninguém com “${procurado}” é esperado hoje`}
            texto="Procure em “Quem está no portão?” para saber se a pessoa pode entrar."
          />
        </div>
      )}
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
