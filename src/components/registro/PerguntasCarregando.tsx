import { CampoTexto } from '@/components/ui/CampoTexto';
import { Osso } from '@/components/ui/Esqueleto';
import type { TipoPessoa } from '@/types/dto/portaria';
import { variar } from '@/utils/variar';
import { BarraDePassos, PERGUNTAS } from './BarraDePassos';
import quemE from './QuemE.module.css';
import styles from './Registro.module.css';

const ESPERADOS_CARREGANDO = 4;
const EMPRESAS_CARREGANDO = 3;
const RESPOSTAS_CARREGANDO = 3;

export function PerguntasCarregando({ tipo, comAutorizacao }: { tipo: TipoPessoa; comAutorizacao: boolean }) {
  return (
    <div className={styles.registro}>
      <BarraDePassos
        atual={comAutorizacao ? 2 : 0}
        respostas={[<Osso key="quem" largura={150} />, <Osso key="onde" largura={90} />, null]}
      />
      <div className={styles.cartao}>{comAutorizacao ? <PodeEntrarCarregando /> : <QuemECarregando tipo={tipo} />}</div>
    </div>
  );
}

function QuemECarregando({ tipo }: { tipo: TipoPessoa }) {
  const ehEntregador = tipo === 'ENTREGADOR';
  return (
    <div className={quemE.quemE}>
      <header className={quemE.topo}>
        <h2>{PERGUNTAS[0]}</h2>
        <p>
          <Osso largura={320} />
        </p>
      </header>
      <div className={quemE.campos}>
        <CampoTexto rotulo="Nome completo" tamanho="xl" readOnly value="" />
        <CampoTexto rotulo="Placa" opcional tamanho="xl" placeholder="ABC1D23" readOnly value="" />
        {ehEntregador ? null : (
          <CampoTexto rotulo="RG ou CPF" opcional tamanho="xl" placeholder="Número do documento" readOnly value="" />
        )}
        <Osso largura="100%" altura={72} />
      </div>
      {ehEntregador ? (
        <div className={styles.ossos}>
          {Array.from({ length: 2 }, (_, coluna) => (
            <div key={coluna}>
              {Array.from({ length: EMPRESAS_CARREGANDO }, (_vazio, linha) => (
                <Osso key={linha} className={styles.cresce} largura="100%" altura="auto" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className={quemE.esperados}>
          <h3>Está nesta lista? Já tem autorização</h3>
          <ul>
            {Array.from({ length: ESPERADOS_CARREGANDO }, (_, linha) => (
              <li key={linha}>
                <span className={quemE.pessoa}>
                  <strong>
                    <Osso largura={variar(linha, 100, 140)} />
                  </strong>
                  <span>
                    <Osso largura={variar(linha + 3, 110, 160)} />
                  </span>
                </span>
                <Osso largura={136} altura={44} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PodeEntrarCarregando() {
  return (
    <div className={styles.ossos}>
      <div>
        <header>
          <h2>{PERGUNTAS[2]}</h2>
          <p>
            <Osso largura={220} />
          </p>
        </header>
        <Osso className={styles.cresce} largura="100%" altura="auto" />
      </div>
      <div>
        <Osso largura={210} altura={32} />
        {Array.from({ length: RESPOSTAS_CARREGANDO }, (_, linha) => (
          <Osso key={linha} largura="100%" altura={66} />
        ))}
      </div>
    </div>
  );
}
