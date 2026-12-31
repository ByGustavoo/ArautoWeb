import { PainelChegada } from '@/components/encomendas/PainelChegada';
import { PainelEntregarCarregando } from '@/components/encomendas/PainelEntregar';
import { PendentesCarregando } from '@/components/encomendas/ListaDePendentes';
import { CampoBusca } from '@/components/ui/CampoBusca';
import { Esqueleto, Osso } from '@/components/ui/Esqueleto';
import { FichasDeFiltro } from '@/components/ui/FichasDeFiltro';
import tela from '@/components/ui/TelaComDetalhe.module.css';
import { juntarClasses } from '@/utils/juntarClasses';
import { BUSCA_DAS_ENCOMENDAS, FILTROS_DE_PENDENTES } from './filtros';
import styles from './PaginaEncomendas.module.css';
import { TopoDasEncomendas } from './TopoDasEncomendas';

const naoMudar = () => undefined;

export function EncomendasCarregando({ chegando }: { chegando: boolean }) {
  return (
    <Esqueleto className={juntarClasses(tela.tela, styles.tela)}>
      <TopoDasEncomendas
        resumo={<Osso largura={290} />}
        total={<Osso largura={18} />}
        aba="PENDENTES"
        chegando={chegando}
        aoMudarAba={naoMudar}
        aoAlternarChegada={naoMudar}
      />
      <div className={tela.colunas}>
        <section className={tela.cartao}>
          <div className={tela.filtros}>
            <FichasDeFiltro
              opcoes={FILTROS_DE_PENDENTES}
              filtro="TODAS"
              contar={() => <Osso largura="1.8ch" />}
              aoMudar={naoMudar}
            />
            <CampoBusca className={tela.busca} rotulo={BUSCA_DAS_ENCOMENDAS} valor="" aoMudar={naoMudar} />
          </div>
          <div className={tela.rolagem}>
            <PendentesCarregando />
          </div>
        </section>
        <section className={juntarClasses(tela.cartao, tela.detalhe, styles.painel, chegando && styles.chegada)}>
          {chegando ? (
            <PainelChegada unidades={[]} aoChegar={naoMudar} aoFechar={naoMudar} />
          ) : (
            <PainelEntregarCarregando />
          )}
        </section>
      </div>
    </Esqueleto>
  );
}
