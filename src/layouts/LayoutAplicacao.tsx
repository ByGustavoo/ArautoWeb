import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LimiteDeErro } from '@/components/erro/LimiteDeErro';
import { TelaQueParou } from '@/components/erro/TelaQueParou';
import { Cabecalho } from '@/components/layout/Cabecalho';
import { EntradaDaTela } from '@/components/layout/EntradaDaTela';
import { MenuLateral } from '@/components/layout/MenuLateral';
import { TrocaDeTela } from '@/components/layout/TrocaDeTela';
import { CHAVE_MENU_LATERAL } from '@/constants/aplicacao';
import { useArmazenamentoLocal } from '@/hooks/useArmazenamentoLocal';
import { useEhTablet } from '@/hooks/useConsultaMidia';
import { useTravarRolagem } from '@/hooks/useTravarRolagem';
import { ProvedorResumo } from '@/providers/ProvedorResumo';
import { useSessao } from '@/providers/ProvedorSessao';
import { caminhos } from '@/routes/caminhos';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './LayoutAplicacao.module.css';

const ID_CONTEUDO = 'conteudo';

export function LayoutAplicacao() {
  const { usuario } = useSessao();
  const [preferenciaRecolhido, setRecolhido] = useArmazenamentoLocal(CHAVE_MENU_LATERAL, false);
  const [menuAberto, setMenuAberto] = useState(false);
  const ehTablet = useEhTablet();
  const { pathname, key: visita } = useLocation();
  const recolhido = preferenciaRecolhido && !ehTablet;
  const fecharMenu = useCallback(() => setMenuAberto(false), []);

  useEffect(() => {
    setMenuAberto(false);
    window.scrollTo(0, 0);
  }, [pathname, ehTablet]);

  useEffect(() => {
    if (!menuAberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAberto(false);
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [menuAberto]);

  useTravarRolagem(menuAberto);

  if (!usuario) return <Navigate to={caminhos.login} replace />;

  return (
    <ProvedorResumo idUsuario={usuario.id}>
      <div className={juntarClasses(styles.shell, recolhido && styles.shellCollapsed)}>
        <a className="skip-link" href={`#${ID_CONTEUDO}`}>
          Pular para o conteúdo
        </a>
        <MenuLateral
          usuario={usuario}
          recolhido={recolhido}
          abertoNoMobile={menuAberto}
          aoAlternarRecolhido={() => setRecolhido(!recolhido)}
          aoFecharMobile={fecharMenu}
        />
        <div className={styles.main}>
          <Cabecalho usuario={usuario} aoAbrirMenu={() => setMenuAberto(true)} />
          <main className={styles.content} id={ID_CONTEUDO} tabIndex={-1}>
            <TrocaDeTela className={styles.container} caminho={pathname}>
              <LimiteDeErro
                visita={visita}
                alternativa={(falha) => <TelaQueParou perfil={usuario.perfil} {...falha} />}
              >
                <EntradaDaTela caminho={pathname}>
                  <Outlet />
                </EntradaDaTela>
              </LimiteDeErro>
            </TrocaDeTela>
          </main>
        </div>
      </div>
    </ProvedorResumo>
  );
}
