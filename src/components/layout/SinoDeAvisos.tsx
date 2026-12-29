import { useId } from 'react';
import type { CSSProperties } from 'react';
import { Bell, KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Ramal } from '@/components/comum/Ramal';
import { Botao } from '@/components/ui/Botao';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { useEstadoDoResumo } from '@/providers/ProvedorResumo';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverAvisos, explicarAvisos } from '@/regras/avisos';
import { descreverVolumes } from '@/regras/encomendas';
import { caminhos } from '@/routes/caminhos';
import type { EstadoDosUsuarios } from '@/routes/caminhos';
import type { EncomendaPendenteResponseDTO } from '@/types/dto/portaria';
import type { PedidoDeSenhaResponseDTO } from '@/types/dto/usuario';
import { escreverMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './SinoDeAvisos.module.css';

export function SinoDeAvisos() {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const { dados, falhou, tentarDeNovo } = useEstadoDoResumo();
  const idDoTitulo = useId();
  const paradas = dados?.encomendasParadas ?? [];
  const pedidos = dados?.pedidosDeSenha ?? [];
  const total = paradas.length + pedidos.length;
  const totais = { pedidosDeSenha: pedidos.length, encomendasParadas: paradas.length };
  const navegar = useNavigate();

  const abrirPedido = (idUsuario: string) => {
    const estado: EstadoDosUsuarios = { idUsuario };
    fechar();
    navegar(caminhos.usuarios, { state: estado });
  };

  return (
    <div ref={area} className={styles.area} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        type="button"
        className={styles.sino}
        onClick={alternar}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-label={dados ? `Avisos: ${descreverAvisos(totais).toLowerCase()}` : 'Avisos'}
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
            <h2 id={idDoTitulo}>{falhou ? 'Não foi possível carregar os avisos' : dados ? descreverAvisos(totais) : 'Avisos'}</h2>
            {falhou ? (
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            ) : (
              <p>{dados ? explicarAvisos(totais) : 'Carregando…'}</p>
            )}
          </header>
          {total > 0 ? (
            <ul className={styles.lista}>
              {pedidos.map((pedido) => (
                <Pedido key={pedido.idUsuario} pedido={pedido} aoAbrir={() => abrirPedido(pedido.idUsuario)} />
              ))}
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

function Pedido({ pedido: { nome, cargo, em }, aoAbrir }: { pedido: PedidoDeSenhaResponseDTO; aoAbrir: () => void }) {
  return (
    <li className={juntarClasses(styles.aviso, styles.pedido)}>
      <KeyRound size={20} strokeWidth={2} aria-hidden="true" />
      <div className={styles.texto}>
        <p className={styles.pessoa}>{nome} pediu uma nova senha</p>
        <p className={styles.oQue}>
          {cargo}, {escreverMomento(em, AGORA_FICTICIO)}
        </p>
      </div>
      <Botao variante="secondary" tamanho="sm" aria-label={`Abrir o pedido de ${nome}`} onClick={aoAbrir}>
        Abrir
      </Botao>
    </li>
  );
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
