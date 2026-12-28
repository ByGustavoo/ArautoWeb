import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { SimboloMarca } from '@/components/comum/SimboloMarca';
import { NOME_APLICACAO } from '@/constants/aplicacao';
import { navegacaoDoPerfil } from '@/constants/navegacao';
import type { ItemNavegacao } from '@/constants/navegacao';
import { NOME_CONDOMINIO } from '@/mocks/condominio';
import { useResumo } from '@/providers/ProvedorResumo';
import type { PerfilUsuario } from '@/types/dto/usuario';
import { manterTabDentro } from '@/utils/foco';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MenuLateral.module.css';

interface MenuLateralProps {
  perfil: PerfilUsuario;
  recolhido: boolean;
  abertoNoMobile: boolean;
  aoAlternarRecolhido: () => void;
  aoFecharMobile: () => void;
}

export function MenuLateral({
  perfil,
  recolhido,
  abertoNoMobile,
  aoAlternarRecolhido,
  aoFecharMobile,
}: MenuLateralProps) {
  const menu = useRef<HTMLElement>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const IconeDeRecolher = recolhido ? PanelLeftOpen : PanelLeftClose;

  useEffect(() => {
    if (!abertoNoMobile) return;
    const area = menu.current;
    const quemAbriu = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const pedido = requestAnimationFrame(() => botaoFechar.current?.focus());

    const aoTeclar = (evento: KeyboardEvent) => {
      if (area) manterTabDentro(evento, area);
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      cancelAnimationFrame(pedido);
      document.removeEventListener('keydown', aoTeclar);
      const focado = document.activeElement;
      if (!focado || focado === document.body || area?.contains(focado)) quemAbriu?.focus();
    };
  }, [abertoNoMobile]);

  return (
    <>
      <div
        className={juntarClasses(styles.scrim, abertoNoMobile && styles.scrimVisible)}
        onClick={aoFecharMobile}
        aria-hidden="true"
      />
      <aside
        ref={menu}
        className={juntarClasses(styles.sidebar, recolhido && styles.collapsed, abertoNoMobile && styles.mobileOpen)}
        aria-label="Menu principal"
      >
        <div className={styles.brand}>
          <span className={styles.brandMark}>
            <SimboloMarca tamanho={22} emFundoEscuro />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>{NOME_APLICACAO}</span>
            <span className={styles.condominio}>{NOME_CONDOMINIO}</span>
          </span>
          <button
            ref={botaoFechar}
            type="button"
            className={styles.closeMobile}
            onClick={aoFecharMobile}
            aria-label="Fechar menu"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <nav className={styles.nav}>
          {navegacaoDoPerfil(perfil).map(({ titulo, itens }) => (
            <div className={styles.section} key={titulo ?? 'inicio'}>
              {titulo && !recolhido ? <p className={styles.sectionTitle}>{titulo}</p> : null}
              {itens.map((item) => (
                <ItemDoMenu key={item.destino} item={item} />
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.collapseButton}
            onClick={aoAlternarRecolhido}
            aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'}
          >
            <IconeDeRecolher size={18} strokeWidth={2} />
          </button>
        </div>
      </aside>
    </>
  );
}

function ItemDoMenu({ item: { rotulo, icone: Icone, destino, contagem } }: { item: ItemNavegacao }) {
  const resumo = useResumo();
  const total = contagem ? resumo?.[contagem] : undefined;

  return (
    <NavLink
      to={destino}
      aria-label={total ? `${rotulo}, ${total}` : rotulo}
      className={({ isActive }) => juntarClasses(styles.item, isActive && styles.itemActive)}
    >
      <Icone className={styles.itemIcon} size={18} strokeWidth={2} aria-hidden="true" />
      <span className={styles.itemLabel}>{rotulo}</span>
      {total ? <span className={styles.contagem}>{total}</span> : null}
      <span className={styles.dica} aria-hidden="true">
        {rotulo}
      </span>
    </NavLink>
  );
}
