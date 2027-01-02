import type { ReactNode } from 'react';
import { Phone, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Osso } from '@/components/ui/Esqueleto';
import { IconeRedondo } from '@/components/ui/IconeRedondo';
import type { TomDaEncomenda } from '@/regras/encomendas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Etiqueta.module.css';
import tons from './Tons.module.css';

interface EtiquetaProps {
  tom: TomDaEncomenda;
  icone: LucideIcon;
  titulo: string;
  iconeDoAviso: LucideIcon;
  aviso: ReactNode;
  pessoa?: { nome: string; ramal: string };
  baixa?: boolean;
  aoFechar?: () => void;
}

export function Etiqueta({
  tom,
  icone,
  titulo,
  iconeDoAviso: IconeDoAviso,
  aviso,
  pessoa,
  baixa = false,
  aoFechar,
}: EtiquetaProps) {
  return (
    <header className={juntarClasses(styles.etiqueta, tons[tom], baixa && styles.baixa)}>
      <span className={styles.faixa} data-faixa aria-hidden="true" />
      <IconeRedondo icone={icone} grande className={styles.retrato} />
      <h2>{titulo}</h2>
      <p className={styles.aviso}>
        <IconeDoAviso size={17} strokeWidth={2} aria-hidden="true" />
        {aviso}
      </p>
      {pessoa ? (
        <p className={styles.pessoa}>
          <strong>{pessoa.nome}</strong>
          {pessoa.ramal ? (
            <span>
              <Phone size={16} strokeWidth={2} aria-hidden="true" />
              Ramal {pessoa.ramal}
            </span>
          ) : null}
        </p>
      ) : null}
      {aoFechar ? (
        <button type="button" className={styles.fechar} aria-label="Fechar o registro de chegada" onClick={aoFechar}>
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </header>
  );
}

export function EtiquetaCarregando() {
  return (
    <header className={styles.etiqueta}>
      <Osso className={styles.faixaCarregando} />
      <Osso largura={90} altura={90} className={styles.retrato} />
      <h2>
        <Osso largura={132} />
      </h2>
      <Osso largura={208} altura={34} className={styles.avisoCarregando} />
      <p className={styles.pessoa}>
        <Osso largura={236} />
      </p>
    </header>
  );
}
