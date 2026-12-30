import type { ReactNode } from 'react';
import { Ban, CalendarCheck, ChevronRight, LogIn, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Osso } from '@/components/ui/Esqueleto';
import { NumeroEmContagem } from '@/components/ui/NumeroEmContagem';
import type { FraseDoNumero, NumeroDoDashboard } from '@/regras/indicadores';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './NumerosDaPortaria.module.css';

const NUMEROS = {
  periodo: { rotulo: 'Entradas no período', icone: LogIn, cor: styles.azul },
  hoje: { rotulo: 'Entradas hoje', icone: CalendarCheck, cor: styles.azul },
  pendentes: { rotulo: 'Encomendas pendentes', icone: Package, cor: styles.amarelo },
  negadas: { rotulo: 'Entradas negadas', icone: Ban, cor: styles.vermelho },
};

type NomeDoNumero = keyof typeof NUMEROS;

const NOMES = Object.keys(NUMEROS) as NomeDoNumero[];
const ATRASO_ENTRE_NUMEROS_MS = 90;

export interface NumeroDaPortaria extends NumeroDoDashboard {
  destino: string;
  desenho: ReactNode;
}

export function NumerosDaPortaria({ numeros }: { numeros: Record<NomeDoNumero, NumeroDaPortaria> }) {
  return (
    <ul className={styles.numeros}>
      {NOMES.map((nome, ordem) => {
        const { valor, frase, destino, desenho } = numeros[nome];
        return (
          <li key={nome}>
            <Link className={styles.numero} to={destino}>
              <Conteudo
                nome={nome}
                valor={<NumeroEmContagem valor={valor} atraso={ordem * ATRASO_ENTRE_NUMEROS_MS} />}
                desenho={desenho}
                frase={<Frase key={`${frase.antes}${frase.destaque}${frase.depois}`} {...frase} />}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NumerosCarregando() {
  return (
    <ul className={styles.numeros}>
      {NOMES.map((nome) => (
        <li key={nome}>
          <div className={styles.numero}>
            <Conteudo
              nome={nome}
              valor={<Osso largura="1.7ch" />}
              desenho={<Osso largura="100%" altura={30} />}
              frase={<Osso largura="72%" />}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

interface ConteudoProps {
  nome: NomeDoNumero;
  valor: ReactNode;
  desenho: ReactNode;
  frase: ReactNode;
}

function Conteudo({ nome, valor, desenho, frase }: ConteudoProps) {
  const { rotulo, icone: Icone, cor } = NUMEROS[nome];
  return (
    <>
      <span className={styles.rotulo}>
        <span className={juntarClasses(styles.icone, cor)}>
          <Icone size={20} strokeWidth={2} aria-hidden="true" />
        </span>
        {rotulo}
        <ChevronRight className={styles.seta} size={16} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className={styles.medida}>
        <strong className={styles.valor}>{valor}</strong>
        <span className={styles.desenho} aria-hidden="true">
          {desenho}
        </span>
      </span>
      <span className={styles.frase}>{frase}</span>
    </>
  );
}

function Frase({ antes, destaque, depois, tom }: FraseDoNumero) {
  return (
    <span className={styles.texto}>
      {antes}
      {destaque ? <b className={styles[tom]}>{destaque}</b> : null}
      {depois}
    </span>
  );
}
