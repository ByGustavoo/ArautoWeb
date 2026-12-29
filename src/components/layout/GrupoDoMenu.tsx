import { useEffect, useId, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { matchPath, useLocation } from 'react-router-dom';
import type { ItemNavegacao, SecaoNavegacao } from '@/constants/navegacao';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { useResumo } from '@/providers/ProvedorResumo';
import { contarAvisos, grupoEstaAberto } from '@/regras/gruposDoMenu';
import type { GruposAbertos } from '@/regras/gruposDoMenu';
import { juntarClasses } from '@/utils/juntarClasses';
import { ItemDoMenu } from './ItemDoMenu';
import styles from './MenuLateral.module.css';

interface GrupoDoMenuProps {
  grupo: NonNullable<SecaoNavegacao['grupo']>;
  itens: ItemNavegacao[];
  recolhido: boolean;
  guardados: GruposAbertos;
  aoGuardar: (rotulo: string, aberto: boolean) => void;
}

export function GrupoDoMenu({ grupo, itens, recolhido, guardados, aoGuardar }: GrupoDoMenuProps) {
  const { pathname } = useLocation();
  const comTelaAtual = itens.some(({ destino }) => matchPath({ path: destino, end: false }, pathname));
  const tinhaTelaAtual = useRef(comTelaAtual);

  useEffect(() => {
    if (comTelaAtual && !tinhaTelaAtual.current) aoGuardar(grupo.rotulo, true);
    tinhaTelaAtual.current = comTelaAtual;
  }, [comTelaAtual, grupo.rotulo, aoGuardar]);

  if (recolhido) return <GrupoRecolhido grupo={grupo} itens={itens} comTelaAtual={comTelaAtual} />;

  const aberto = grupoEstaAberto(grupo, guardados, comTelaAtual);
  return (
    <GrupoExpandido
      grupo={grupo}
      itens={itens}
      comTelaAtual={comTelaAtual}
      aberto={aberto}
      aoAlternar={() => aoGuardar(grupo.rotulo, !aberto)}
    />
  );
}

interface GrupoProps extends Pick<GrupoDoMenuProps, 'grupo' | 'itens'> {
  comTelaAtual: boolean;
}

interface GrupoExpandidoProps extends GrupoProps {
  aberto: boolean;
  aoAlternar: () => void;
}

function GrupoExpandido({
  grupo: { rotulo, icone: Icone },
  itens,
  comTelaAtual,
  aberto,
  aoAlternar,
}: GrupoExpandidoProps) {
  const id = useId();
  const total = contarAvisos(useResumo(), itens);
  const avisos = aberto ? 0 : total;

  return (
    <>
      <button
        type="button"
        className={juntarClasses(styles.item, comTelaAtual && styles.itemActive)}
        onClick={aoAlternar}
        aria-expanded={aberto}
        aria-controls={aberto ? id : undefined}
        aria-label={avisos ? `${rotulo}, ${avisos}` : rotulo}
      >
        <Icone className={styles.itemIcon} size={18} strokeWidth={2} aria-hidden="true" />
        <span className={styles.itemLabel}>{rotulo}</span>
        {avisos ? <span className={styles.contagem}>{avisos}</span> : null}
        <ChevronDown className={styles.chevron} size={15} strokeWidth={2} aria-hidden="true" />
      </button>
      {aberto ? (
        <div id={id} className={styles.children} role="group" aria-label={rotulo}>
          {itens.map((item) => (
            <ItemDoMenu key={item.destino} item={item} dentroDeGrupo />
          ))}
        </div>
      ) : null}
    </>
  );
}

function GrupoRecolhido({ grupo: { rotulo, icone: Icone }, itens, comTelaAtual }: GrupoProps) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const total = contarAvisos(useResumo(), itens);

  return (
    <div ref={area} className={styles.groupArea} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        type="button"
        className={juntarClasses(styles.item, comTelaAtual && styles.itemActive)}
        onClick={alternar}
        aria-expanded={aberto}
        aria-label={total ? `${rotulo}, ${total}` : rotulo}
      >
        <Icone className={styles.itemIcon} size={18} strokeWidth={2} aria-hidden="true" />
        {total ? <span className={styles.contagem}>{total}</span> : null}
        {aberto ? null : (
          <span className={styles.dica} aria-hidden="true">
            {rotulo}
          </span>
        )}
      </button>
      {aberto ? (
        <div ref={painel} className={styles.flyout} role="group" aria-label={rotulo} tabIndex={-1}>
          <p className={styles.flyoutTitle} aria-hidden="true">
            {rotulo}
          </p>
          {itens.map((item) => (
            <ItemDoMenu key={item.destino} item={item} dentroDeGrupo aoEscolher={fechar} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
