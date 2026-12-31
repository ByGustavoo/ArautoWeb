import type { CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';
import type { ItemNavegacao } from '@/constants/navegacao';
import { useResumo } from '@/providers/ProvedorResumo';
import { contarAvisos } from '@/regras/gruposDoMenu';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MenuLateral.module.css';

interface ItemDoMenuProps {
  item: ItemNavegacao;
  ordem?: number;
  dentroDeGrupo?: boolean;
  aoEscolher?: () => void;
}

export function ItemDoMenu({ item, ordem = 0, dentroDeGrupo = false, aoEscolher }: ItemDoMenuProps) {
  const { rotulo, icone: Icone, destino } = item;
  const total = contarAvisos(useResumo(), [item]);
  const nome = total ? `${rotulo}, ${total}` : rotulo;
  const naCascata = { '--ordem': ordem } as CSSProperties;

  if (dentroDeGrupo) {
    return (
      <NavLink
        to={destino}
        aria-label={nome}
        style={naCascata}
        onClick={aoEscolher}
        className={({ isActive }) => juntarClasses(styles.child, isActive && styles.childActive)}
      >
        <span className={styles.childLabel}>{rotulo}</span>
        {total ? <span className={styles.contagem}>{total}</span> : null}
      </NavLink>
    );
  }

  return (
    <NavLink
      to={destino}
      aria-label={nome}
      style={naCascata}
      className={({ isActive }) => juntarClasses(styles.item, isActive && styles.itemActive)}
    >
      <Icone className={styles.itemIcon} size={18} strokeWidth={2} aria-hidden="true" />
      <span className={styles.itemLabel}>{rotulo}</span>
      {total ? <span className={styles.contagem}>{total}</span> : null}
      {total ? <span className={styles.somaNoIcone}>{total}</span> : null}
      <span className={styles.dica} aria-hidden="true">
        {rotulo}
      </span>
    </NavLink>
  );
}
