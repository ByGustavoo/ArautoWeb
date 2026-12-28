import { useId } from 'react';
import type { CSSProperties } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Ramal } from '@/components/comum/Ramal';
import { Botao } from '@/components/ui/Botao';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { DIAS_PARA_DESTACAR_ENCOMENDA, descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './SinoDeAvisos.module.css';

function descreverTotal(total: number): string {
  if (total === 0) return 'Nenhum aviso';
  return total === 1 ? '1 encomenda parada' : `${total} encomendas paradas`;
}

export function SinoDeAvisos() {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const { dados, falhou, tentarDeNovo } = useEstadoDoResumo();
  const idDoTitulo = useId();
  const paradas = dados?.encomendasParadas ?? [];
  const total = paradas.length;

  return (
    <div ref={area} className={styles.area} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        type="button"
        className={styles.sino}
        onClick={alternar}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-label={dados ? `Avisos: ${descreverTotal(total).toLowerCase()}` : 'Avisos'}
      >
        <Bell size={18} strokeWidth={2} />
        {total > 0 ? (
          <span className={styles.badgeCount} style={{ '--badge-chars': String(total).length } as CSSProperties}>
            {total}
          </span>
        ) : null}
      </button>

      {aberto ? (
        <div ref={painel} className={styles.painel} role="dialog" aria-labelledby={idDoTitulo} tabIndex={-1}>
          <header className={styles.topo}>
            <h2 id={idDoTitulo}>{falhou ? 'Não foi possível carregar os avisos' : dados ? descreverTotal(total) : 'Avisos'}</h2>
            {falhou ? (
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            ) : (
              <p>{explicar(dados !== null, total)}</p>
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

function explicar(carregou: boolean, total: number): string {
  if (!carregou) return 'Carregando…';
  if (total === 0) return `Encomendas paradas há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais aparecem aqui.`;
  const chegada = total === 1 ? 'Chegou' : 'Chegaram';
  return `${chegada} há ${DIAS_PARA_DESTACAR_ENCOMENDA} dias ou mais. Interfone para avisar.`;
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
