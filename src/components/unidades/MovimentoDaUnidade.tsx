import { useState } from 'react';
import { Ban, LogIn, PackageCheck, PackagePlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { Ficha } from '@/components/ui/Ficha';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { filtrarMovimento, nomearDiaDoMovimento } from '@/regras/movimentoDaUnidade';
import type { FiltroDoMovimento, ItemDoMovimento } from '@/regras/movimentoDaUnidade';
import { caminhoDasEncomendas } from '@/routes/caminhos';
import { formatarHora } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './PaginaDaUnidade.module.css';

const FILTROS: { valor: FiltroDoMovimento; rotulo: string }[] = [
  { valor: 'TUDO', rotulo: 'Tudo' },
  { valor: 'ENTRADAS', rotulo: 'Entradas' },
  { valor: 'ENCOMENDAS', rotulo: 'Encomendas' },
];

const TITULO = 'Entradas e encomendas';
const LINHAS_CARREGANDO = 9;

const ICONES = { ENTRADA: LogIn, NEGADA: Ban, CHEGADA: PackagePlus, RETIRADA: PackageCheck };

const VAZIO: Record<FiltroDoMovimento, { titulo: string; texto: string }> = {
  TUDO: { titulo: 'Nada por aqui ainda', texto: 'As entradas e as encomendas desta unidade aparecem aqui.' },
  ENTRADAS: { titulo: 'Nenhuma entrada ainda', texto: 'Quem vier para esta unidade aparece aqui.' },
  ENCOMENDAS: { titulo: 'Nenhuma encomenda ainda', texto: 'O que chegar para esta unidade aparece aqui.' },
};

export function MovimentoCarregando() {
  return (
    <section className={styles.cartao}>
      <header className={styles.topoDoMovimento}>
        <h2>{TITULO}</h2>
        <div className={styles.fichas}>
          {FILTROS.map(({ valor, rotulo }) => (
            <Ficha key={valor} rotulo={rotulo} marcada={valor === 'TUDO'} aoClicar={() => undefined} />
          ))}
        </div>
      </header>
      <div className={styles.rolagem}>
        <ol className={styles.lista}>
          {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
            <li key={linha} className={styles.acontecimento}>
              <time>
                <strong>
                  <Osso largura={variar(linha, 34, 46)} />
                </strong>
                <span>
                  <Osso largura={38} />
                </span>
              </time>
              <Osso className={styles.iconeCarregando} largura={38} altura={38} />
              <div className={styles.fato}>
                <strong>
                  <Osso largura={variar(linha, 112, 188)} />
                </strong>
                <span>
                  <Osso largura={variar(linha + 3, 90, 330)} />
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function MovimentoDaUnidade({ itens }: { itens: ItemDoMovimento[] }) {
  const navegar = useNavigate();
  const [filtro, setFiltro] = useState<FiltroDoMovimento>('TUDO');
  const visiveis = filtrarMovimento(itens, filtro);

  return (
    <section className={styles.cartao} aria-labelledby="titulo-do-movimento">
      <header className={styles.topoDoMovimento}>
        <h2 id="titulo-do-movimento">{TITULO}</h2>
        <div className={styles.fichas} role="group" aria-label="Mostrar">
          {FILTROS.map(({ valor, rotulo }) => (
            <Ficha key={valor} rotulo={rotulo} marcada={filtro === valor} aoClicar={() => setFiltro(valor)} />
          ))}
        </div>
      </header>
      <div className={styles.rolagem}>
        {visiveis.length > 0 ? (
          <ol className={styles.lista}>
            {visiveis.map(({ id, tipo, dataHora, titulo, detalhe, idParaEntregar }) => {
              const Icone = ICONES[tipo];
              return (
                <li key={id} className={styles.acontecimento}>
                  <time dateTime={dataHora}>
                    <strong>{nomearDiaDoMovimento(dataHora, AGORA_FICTICIO)}</strong>
                    <span>{formatarHora(dataHora)}</span>
                  </time>
                  <span className={juntarClasses(styles.icone, tipo === 'NEGADA' && styles.negada)}>
                    <Icone size={18} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className={styles.fato}>
                    <strong>{titulo}</strong>
                    <span>{detalhe}</span>
                  </div>
                  {idParaEntregar === null ? null : (
                    <Botao
                      variante="secondary"
                      tamanho="sm"
                      aria-label={`Entregar: ${titulo}, ${detalhe}`}
                      onClick={() => navegar(caminhoDasEncomendas('entrega', idParaEntregar))}
                    >
                      Entregar
                    </Botao>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <AvisoDaLista {...VAZIO[filtro]} />
        )}
      </div>
    </section>
  );
}
