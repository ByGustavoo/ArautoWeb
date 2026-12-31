import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Ramal } from '@/components/comum/Ramal';
import { Botao } from '@/components/ui/Botao';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { descreverAvisos, explicarAvisos } from '@/regras/avisos';
import { descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './SinoDeAvisos.module.css';

export function SinoDeAvisos() {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const { dados, falhou, tentarDeNovo } = useEstadoDoResumo();
  const idDoTitulo = useId();
  const paradas = dados?.encomendasParadas ?? [];
  const total = paradas.length;
  const badalada = useBadalada(total);

  return (
    <div ref={area} className={styles.area} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        type="button"
        className={styles.sino}
        data-com-avisos={total > 0 || undefined}
        onClick={alternar}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-label={dados ? `Avisos: ${descreverAvisos(total).toLowerCase()}` : 'Avisos'}
      >
        <Bell key={badalada} className={styles.icone} size={18} strokeWidth={2} aria-hidden="true" />
        {total > 0 ? (
          <span
            key={total}
            className={styles.badgeCount}
            style={{ '--badge-chars': String(total).length } as CSSProperties}
          >
            {total}
          </span>
        ) : null}
      </button>

      {aberto ? (
        <div ref={painel} className={styles.painel} role="dialog" aria-labelledby={idDoTitulo} tabIndex={-1}>
          <header className={styles.topo}>
            <h2 id={idDoTitulo}>{falhou ? 'Não foi possível carregar os avisos' : dados ? descreverAvisos(total) : 'Avisos'}</h2>
            {falhou ? (
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            ) : (
              <p>{dados ? explicarAvisos(total) : 'Carregando…'}</p>
            )}
          </header>
          {total > 0 ? (
            <ul className={styles.lista}>
              {paradas.map((encomenda) => (
                <Aviso key={encomenda.id} encomenda={encomenda} />
              ))}
            </ul>
          ) : null}
          <Link className={styles.todas} to={caminhos.encomendas} onClick={fechar}>
            Ver todas as encomendas
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function useBadalada(total: number): number {
  const [badalada, setBadalada] = useState(0);
  const anterior = useRef(total);

  useEffect(() => {
    if (total > anterior.current) setBadalada((atual) => atual + 1);
    anterior.current = total;
  }, [total]);

  return badalada;
}

function Aviso({ encomenda }: { encomenda: EncomendaPendenteResponseDTO }) {
  const { unidade, destinatario, transportadora, diasParada, ramal } = encomenda;

  return (
    <li className={styles.aviso}>
      <div className={styles.texto}>
        <p className={styles.quem}>
          <strong>{formatarUnidade(unidade)}</strong>
          {destinatario}
        </p>
        <p className={styles.oQue}>
          {[descreverVolumes(encomenda), transportadora].filter(Boolean).join(', ')}, há <span className={styles.dias}>{diasParada} dias</span>
        </p>
      </div>
      <Ramal>{ramal}</Ramal>
    </li>
  );
}
