import { useEffect, useId, useRef } from 'react';
import type { CSSProperties } from 'react';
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
  ordem: number;
  recolhido: boolean;
  guardados: GruposAbertos;
  aoGuardar: (rotulo: string, aberto: boolean) => void;
}

export function GrupoDoMenu({ grupo, itens, ordem, recolhido, guardados, aoGuardar }: GrupoDoMenuProps) {
  const { rotulo, icone: Icone } = grupo;
  const { pathname } = useLocation();
  const id = useId();
  const lista = usePainelFlutuante();
  const total = contarAvisos(useResumo(), itens);
  const comTelaAtual = itens.some(({ destino }) => matchPath({ path: destino, end: false }, pathname));
  const tinhaTelaAtual = useRef(comTelaAtual);
  const guardadoAberto = grupoEstaAberto(grupo, guardados, comTelaAtual);
  const aberto = guardadoAberto && !recolhido;
  const listaAoLado = recolhido && lista.aberto;
  const avisos = aberto ? 0 : total;

  useEffect(() => {
    if (comTelaAtual && !tinhaTelaAtual.current) aoGuardar(rotulo, true);
    tinhaTelaAtual.current = comTelaAtual;
  }, [comTelaAtual, rotulo, aoGuardar]);

  return (
    <div ref={lista.area} className={styles.groupArea} onBlur={lista.aoSairDoFoco}>
      <button
        ref={lista.botao}
        type="button"
        className={juntarClasses(styles.item, comTelaAtual && styles.itemActive)}
        style={{ '--ordem': ordem } as CSSProperties}
        onClick={recolhido ? lista.alternar : () => aoGuardar(rotulo, !guardadoAberto)}
        aria-expanded={recolhido ? lista.aberto : aberto}
        aria-controls={aberto ? id : undefined}
        aria-label={avisos ? `${rotulo}, ${avisos}` : rotulo}
      >
        <Icone className={styles.itemIcon} size={18} strokeWidth={2} aria-hidden="true" />
        <span className={styles.itemLabel}>{rotulo}</span>
        {avisos ? <span className={styles.contagem}>{avisos}</span> : null}
        <ChevronDown className={styles.chevron} size={15} strokeWidth={2} aria-hidden="true" />
        {total ? <span className={styles.somaNoIcone}>{total}</span> : null}
        {listaAoLado ? null : (
          <span className={styles.dica} aria-hidden="true">
            {rotulo}
          </span>
        )}
      </button>

      <div className={juntarClasses(styles.dobra, aberto && styles.dobraAberta)}>
        <div className={styles.dentroDaDobra}>
          <div id={id} className={styles.children} role="group" aria-label={rotulo}>
            {itens.map((item, posicao) => (
              <ItemDoMenu key={item.destino} item={item} ordem={ordem + 1 + posicao} dentroDeGrupo />
            ))}
          </div>
        </div>
      </div>

      {listaAoLado ? (
        <div ref={lista.painel} className={styles.flyout} role="group" aria-label={rotulo} tabIndex={-1}>
          <p className={styles.flyoutTitle} aria-hidden="true">
            {rotulo}
          </p>
          {itens.map((item) => (
            <ItemDoMenu key={item.destino} item={item} dentroDeGrupo aoEscolher={lista.fechar} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
