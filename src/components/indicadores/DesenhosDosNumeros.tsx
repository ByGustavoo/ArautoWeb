import { useId } from 'react';
import type { CSSProperties } from 'react';
import {
  agruparMovimento,
  arrumarQuadrados,
  medirTrilho,
  posicionarNoPeriodo,
  tracarCurva,
} from '@/regras/desenhosDoDashboard';
import type { EntradasPorDiaResponseDTO, PeriodoRequestDTO } from '@/types/dto/dashboard';
import { formatarDiaMes } from '@/utils/datas';
import { formatarNumero } from '@/utils/formatarNumero';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './DesenhosDosNumeros.module.css';

const LARGURA = 170;
const ALTURA = 44;
const ALTURA_DA_CURVA = 40;

function noLugar(posicao: number): CSSProperties {
  return { '--lugar': `${posicao}%` } as CSSProperties;
}

export function CurvaDoPeriodo({ dias, hoje }: { dias: EntradasPorDiaResponseDTO[]; hoje: string }) {
  const degrade = useId();
  const curva = tracarCurva(agruparMovimento(dias, hoje), LARGURA, ALTURA_DA_CURVA);
  if (!curva) return null;
  return (
    <svg key={curva} className={styles.curva} viewBox={`0 0 ${LARGURA} ${ALTURA}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={degrade} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="var(--accent)" stopOpacity="0.38" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className={styles.sombra} d={`${curva}L${LARGURA} ${ALTURA}L0 ${ALTURA}Z`} fill={`url(#${degrade})`} />
      <path className={styles.traco} d={curva} />
    </svg>
  );
}

export function TrilhoDeHoje({ atual, normal }: { atual: number; normal: number }) {
  const medidas = medirTrilho(atual, normal);
  return (
    <span className={styles.trilho} style={noLugar(medidas.normal)}>
      <span className={styles.pista}>
        <i style={{ '--falta': `${100 - medidas.atual}%` } as CSSProperties} />
        <b />
      </span>
      <span className={styles.normal}>
        <span>normal: {formatarNumero(normal)}</span>
      </span>
    </span>
  );
}

export function QuadradosDasPendentes({ paradas, total }: { paradas: number; total: number }) {
  if (total === 0) return null;
  const arranjo = arrumarQuadrados(total);
  if (!arranjo) {
    return (
      <span className={styles.parte}>
        <i style={{ '--falta': `${(1 - paradas / total) * 100}%` } as CSSProperties} />
      </span>
    );
  }
  return (
    <span className={styles.quadrados} style={{ '--colunas': arranjo.colunas } as CSSProperties}>
      {Array.from({ length: total }, (_, ordem) => (
        <i
          key={ordem}
          className={juntarClasses(ordem < paradas && styles.parada)}
          style={{ '--ordem': ordem / total } as CSSProperties}
        />
      ))}
    </span>
  );
}

interface LinhaDasNegadasProps {
  negadasEm: string[];
  periodo: PeriodoRequestDTO;
  hoje: string;
}

export function LinhaDasNegadas({ negadasEm, periodo, hoje }: LinhaDasNegadasProps) {
  const { inicio, fim } = periodo;
  const nomeDoFim = fim === hoje ? 'hoje' : formatarDiaMes(fim);
  return (
    <span className={styles.tempo}>
      <span key={`${inicio}-${fim}`} className={styles.riscos}>
        {negadasEm.map((dataHora, indice) => (
          <i
            key={`${dataHora}-${negadasEm.length - indice}`}
            style={{ ...noLugar(posicionarNoPeriodo(dataHora, periodo)), '--ordem': posicionarNoPeriodo(dataHora, periodo) / 100 } as CSSProperties}
          />
        ))}
      </span>
      <span className={styles.pontas}>
        <span>{inicio === fim ? nomeDoFim : formatarDiaMes(inicio)}</span>
        {inicio === fim ? null : <span>{nomeDoFim}</span>}
      </span>
    </span>
  );
}
