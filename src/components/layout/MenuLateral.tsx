import { useCallback, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { PanelLeftClose, X } from 'lucide-react';
import { CHAVE_GRUPOS_DO_MENU } from '@/constants/aplicacao';
import { navegacaoDoPerfil } from '@/constants/navegacao';
import { useArmazenamentoLocal } from '@/hooks/useArmazenamentoLocal';
import { useNomeDoCondominio } from '@/providers/ProvedorCondominio';
import { ordenarCascata } from '@/regras/gruposDoMenu';
import type { GruposAbertos } from '@/regras/gruposDoMenu';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { manterTabDentro } from '@/utils/foco';
import { juntarClasses } from '@/utils/juntarClasses';
import { GrupoDoMenu } from './GrupoDoMenu';
import { ItemDoMenu } from './ItemDoMenu';
import { MarcaDoMenu } from './MarcaDoMenu';
import styles from './MenuLateral.module.css';

interface MenuLateralProps {
  usuario: UsuarioResponseDTO;
  recolhido: boolean;
  abertoNoMobile: boolean;
  aoAlternarRecolhido: () => void;
  aoFecharMobile: () => void;
}

export function MenuLateral({
  usuario,
  recolhido,
  abertoNoMobile,
  aoAlternarRecolhido,
  aoFecharMobile,
}: MenuLateralProps) {
  const nomeDoCondominio = useNomeDoCondominio();
  const menu = useRef<HTMLElement>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const [grupos, setGrupos] = useArmazenamentoLocal<GruposAbertos>(`${CHAVE_GRUPOS_DO_MENU}:${usuario.id}`, {});
  const secoes = navegacaoDoPerfil(usuario.perfil);
  const { inicios, ultima } = ordenarCascata(secoes);

  const guardarGrupo = useCallback(
    (rotulo: string, aberto: boolean) => setGrupos({ ...grupos, [rotulo]: aberto }),
    [grupos, setGrupos],
  );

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
        style={{ '--ultima': ultima } as CSSProperties}
        aria-label="Menu principal"
      >
        <div className={styles.brand}>
          <MarcaDoMenu condominio={nomeDoCondominio} classeDoTexto={styles.brandText} recebeALogoDoLogin />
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
          {secoes.map(({ grupo, itens }, secao) => (
            <div className={styles.section} key={grupo?.rotulo ?? itens[0]?.destino}>
              {grupo ? (
                <GrupoDoMenu
                  grupo={grupo}
                  itens={itens}
                  ordem={inicios[secao] ?? 0}
                  recolhido={recolhido}
                  guardados={grupos}
                  aoGuardar={guardarGrupo}
                />
              ) : (
                itens.map((item, posicao) => (
                  <ItemDoMenu key={item.destino} item={item} ordem={(inicios[secao] ?? 0) + posicao} />
                ))
              )}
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
            <PanelLeftClose size={18} strokeWidth={2} />
          </button>
        </div>
      </aside>
    </>
  );
}
