import { forwardRef } from 'react';
import { Car, Package, Phone, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Osso } from '@/components/ui/Esqueleto';
import { descreverMoradores, destacarNome } from '@/regras/unidades';
import type { UnidadeEncontrada } from '@/regras/unidades';
import { caminhoDaUnidade } from '@/routes/caminhos';
import type { UnidadeDaListaResponseDTO } from '@/types/dto/unidades';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import styles from './Unidades.module.css';

function NomeDestacado({ nome, busca }: { nome: string; busca: string }) {
  return destacarNome(nome, busca).map(({ texto, destacado }, indice) =>
    destacado ? <mark key={indice}>{texto}</mark> : <span key={indice}>{texto}</span>,
  );
}

interface CartaoDaUnidadeProps {
  encontrada: UnidadeEncontrada<UnidadeDaListaResponseDTO>;
  busca: string;
  destacado: boolean;
  podeCadastrar: boolean;
}

export const CartaoDaUnidade = forwardRef<HTMLAnchorElement, CartaoDaUnidadeProps>(function CartaoDaUnidade(
  { encontrada, busca, destacado, podeCadastrar },
  ref,
) {
  const { titularCombina, morador, outrosMoradores, veiculo } = encontrada;
  const { unidade, moradores, veiculos, ramal, encomendasPendentes } = encontrada.unidade;
  const titular = moradores.find((candidato) => candidato.titular) ?? moradores[0];
  const convite = podeCadastrar ? 'Cadastre o titular' : 'Nenhum titular cadastrado';

  return (
    <Link
      ref={ref}
      className={juntarClasses(styles.unidade, destacado && styles.destacada)}
      to={caminhoDaUnidade(unidade)}
    >
      <span className={styles.linha}>
        <strong className={styles.numero}>{formatarUnidade(unidade)}</strong>
        {encomendasPendentes > 0 ? (
          <span className={styles.selo}>
            <Package size={13} strokeWidth={2} aria-hidden="true" />
            {encomendasPendentes} {encomendasPendentes === 1 ? 'encomenda' : 'encomendas'}
          </span>
        ) : null}
      </span>
      <span className={juntarClasses(styles.titular, !titular && styles.vazia)}>
        {titular ? (
          titularCombina ? (
            <NomeDestacado nome={titular.nome} busca={busca} />
          ) : (
            titular.nome
          )
        ) : (
          'Sem moradores'
        )}
      </span>
      <span className={styles.detalhe}>{titular ? descreverMoradores(moradores.length) : convite}</span>
      {morador ? (
        <span className={styles.achado}>
          <User size={15} strokeWidth={2} aria-hidden="true" />
          <span>
            <NomeDestacado nome={morador} busca={busca} />
            {outrosMoradores > 0 ? ` e mais ${outrosMoradores} moram aqui` : ' mora aqui'}
          </span>
        </span>
      ) : null}
      {veiculo ? (
        <span className={styles.achado}>
          <Car size={15} strokeWidth={2} aria-hidden="true" />
          <span>{veiculo}</span>
        </span>
      ) : null}
      <span className={juntarClasses(styles.linha, styles.rodape)}>
        <span className={styles.dado}>
          <Phone size={15} strokeWidth={2} aria-hidden="true" />
          <span className="visually-hidden">Ramal </span>
          {ramal}
        </span>
        <span className={styles.dado}>
          <Car size={16} strokeWidth={2} aria-hidden="true" />
          {veiculos.length}
          <span className="visually-hidden">{veiculos.length === 1 ? ' veículo' : ' veículos'}</span>
        </span>
      </span>
    </Link>
  );
});

export function CartaoCarregando({ ordem }: { ordem: number }) {
  return (
    <div className={styles.unidade}>
      <span className={styles.linha}>
        <strong className={styles.numero}>
          <Osso largura="6ch" />
        </strong>
        {ordem % 5 === 1 ? <Osso largura={112} altura={22} /> : null}
      </span>
      <span className={styles.titular}>
        <Osso largura={variar(ordem, 78, 124)} />
      </span>
      <span className={styles.detalhe}>
        <Osso largura={variar(ordem + 3, 66, 104)} />
      </span>
      <span className={juntarClasses(styles.linha, styles.rodape)}>
        <span className={styles.dado}>
          <Phone size={15} strokeWidth={2} />
          <Osso largura={32} />
        </span>
        <span className={styles.dado}>
          <Car size={16} strokeWidth={2} />
          <Osso largura={10} />
        </span>
      </span>
    </div>
  );
}
