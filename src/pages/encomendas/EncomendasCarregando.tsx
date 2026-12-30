import { PainelChegada } from '@/components/encomendas/PainelChegada';
import { PainelEntregarCarregando } from '@/components/encomendas/PainelEntregar';
import { PendentesCarregando } from '@/components/encomendas/ListaDePendentes';
import { Abas } from '@/components/ui/Abas';
import { Alternador } from '@/components/ui/Alternador';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { juntarClasses } from '@/utils/juntarClasses';
import { BUSCA_DAS_ENCOMENDAS, PAINEIS } from './paineis';
import type { PainelAberto } from './paineis';
import styles from './PaginaEncomendas.module.css';

const ABAS = [
  { valor: 'PENDENTES', rotulo: 'Para retirar', total: <Osso largura={16} /> },
  { valor: 'RETIRADAS', rotulo: 'Retiradas' },
];

const naoMudar = () => undefined;

export function EncomendasCarregando({ painel }: { painel: PainelAberto }) {
  return (
    <Esqueleto className={styles.tela}>
      <section className={styles.cartao}>
        <div className={styles.topo}>
          <Abas rotulo="Situação das encomendas" abas={ABAS} valor="PENDENTES" idPainel="" aoMudar={naoMudar} />
          <CampoBusca className={styles.busca} rotulo={BUSCA_DAS_ENCOMENDAS} valor="" aoMudar={naoMudar} />
        </div>
        <div className={styles.conteudo}>
          <PendentesCarregando />
        </div>
      </section>
      <section className={juntarClasses(styles.cartao, styles.painel, painel === 'CHEGADA' && styles.chegada)}>
        <Alternador rotulo="O que registrar" opcoes={PAINEIS} valor={painel} aoMudar={naoMudar} />
        {painel === 'CHEGADA' ? <PainelChegada unidades={[]} aoChegar={naoMudar} /> : <PainelEntregarCarregando />}
      </section>
    </Esqueleto>
  );
}
