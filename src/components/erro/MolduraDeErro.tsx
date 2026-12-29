import type { CSSProperties, ReactNode } from 'react';
import { SimboloMarca } from '@/components/comum/SimboloMarca';
import { NOME_APLICACAO, SLOGAN_APLICACAO } from '@/constants/aplicacao';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MolduraDeErro.module.css';

interface MolduraDeErroProps {
  cena: ReactNode;
  sobretitulo: string;
  titulo: string;
  descricao: ReactNode;
  acoes: ReactNode;
  rodape?: ReactNode;
  falha?: boolean;
  aoClicarNaMarca?: () => void;
}

const PULSOS = [
  { coluna: -31, linha: -11, vertical: false, duracao: 7, atraso: 0.4 },
  { coluna: -34, linha: 0, vertical: true, duracao: 9, atraso: 3.1 },
  { coluna: -20, linha: -16, vertical: true, duracao: 8, atraso: 5.2 },
  { coluna: -36, linha: 9, vertical: false, duracao: 10, atraso: 1.8 },
  { coluna: 17, linha: -14, vertical: false, duracao: 8, atraso: 2.4 },
  { coluna: 17, linha: -5, vertical: true, duracao: 9, atraso: 0.9 },
  { coluna: 32, linha: -3, vertical: true, duracao: 7, atraso: 4.3 },
  { coluna: 18, linha: 12, vertical: false, duracao: 10, atraso: 6 },
];

const ordem = (indice: number) => ({ '--ordem': indice }) as CSSProperties;

function FundoAnimado() {
  return (
    <div className={styles.fundo} aria-hidden="true">
      <span className={juntarClasses(styles.brilho, styles.brilhoDeCima)} />
      <span className={juntarClasses(styles.brilho, styles.brilhoDeBaixo)} />
      <span className={styles.grade} />
      <div className={styles.pulsos}>
        {PULSOS.map(({ coluna, linha, vertical, duracao, atraso }) => (
          <span
            key={`${coluna} ${linha}`}
            className={juntarClasses(styles.pulso, vertical && styles.vertical)}
            style={
              {
                '--coluna': coluna,
                '--linha': linha,
                animationDuration: `${duracao}s`,
                animationDelay: `${atraso}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

export function MolduraDeErro({
  cena,
  sobretitulo,
  titulo,
  descricao,
  acoes,
  rodape,
  falha = false,
  aoClicarNaMarca,
}: MolduraDeErroProps) {
  return (
    <div className={juntarClasses(styles.tela, falha && styles.falha)}>
      <FundoAnimado />
      <a
        className={styles.marca}
        href="/"
        aria-label={`${NOME_APLICACAO}, ir para o início`}
        onClick={(evento) => {
          if (!aoClicarNaMarca || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
          evento.preventDefault();
          aoClicarNaMarca();
        }}
      >
        <SimboloMarca tamanho={32} />
        <span className={styles.nome}>
          {NOME_APLICACAO}
          <small>{SLOGAN_APLICACAO}</small>
        </span>
      </a>
      <main className={styles.cartao} role={falha ? 'alert' : undefined}>
        <div className={styles.palco} aria-hidden="true">
          {cena}
        </div>
        <div className={styles.conteudo}>
          <p className={styles.sobretitulo} style={ordem(0)}>
            {sobretitulo}
          </p>
          <h1 className={styles.titulo} style={ordem(1)}>
            {titulo}
          </h1>
          <p className={styles.descricao} style={ordem(2)}>
            {descricao}
          </p>
          <div className={styles.acoes} style={ordem(3)}>
            {acoes}
          </div>
          {rodape ? (
            <div className={styles.rodape} style={ordem(4)}>
              {rodape}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
