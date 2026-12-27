import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Plus, Search, Sun } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { useBuscaNoPortao } from '@/hooks/useBuscaNoPortao';
import { NOME_CONDOMINIO } from '@/mocks/condominio';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useTema } from '@/providers/ProvedorTema';
import { caminhos } from '@/routes/caminhos';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarAgora } from '@/utils/datas';
import { MenuDoUsuario } from './MenuDoUsuario';
import { SinoDeAvisos } from './SinoDeAvisos';
import styles from './Cabecalho.module.css';

interface CabecalhoProps {
  usuario: UsuarioResponseDTO;
  aoAbrirMenu: () => void;
}

export function Cabecalho({ usuario, aoAbrirMenu }: CabecalhoProps) {
  const { tema, alternarTema } = useTema();
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const IconeDoTema = tema === 'dark' ? Sun : Moon;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button type="button" className={styles.menuButton} onClick={aoAbrirMenu} aria-label="Abrir menu">
          <Menu size={20} strokeWidth={2} />
        </button>

        {pathname === caminhos.portaria ? (
          <div className={styles.local}>
            <strong>{NOME_CONDOMINIO}</strong>
            <span>{formatarAgora(AGORA_FICTICIO)}</span>
          </div>
        ) : (
          <BuscaDoCabecalho key={pathname} />
        )}

        <div className={styles.actions}>
          <SinoDeAvisos />

          <button
            type="button"
            className={styles.iconButton}
            onClick={alternarTema}
            aria-label={tema === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
          >
            <IconeDoTema size={18} strokeWidth={2} />
          </button>

          <MenuDoUsuario usuario={usuario} />

          <Botao
            className={styles.botaoDeEntrada}
            tamanho="sm"
            icone={Plus}
            aria-label="Registrar entrada"
            onClick={() => navegar(caminhos.registrarEntrada)}
          >
            <span className={styles.rotuloDoBotao}>Registrar entrada</span>
          </Botao>
        </div>
      </div>
    </header>
  );
}

function BuscaDoCabecalho() {
  const { busca, setBusca, campo, enviar } = useBuscaNoPortao();

  return (
    <form className={styles.busca} role="search" onSubmit={enviar}>
      <Search size={16} strokeWidth={2} aria-hidden="true" />
      <input
        ref={campo}
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
        placeholder="Buscar nome ou placa"
        aria-label="Buscar nome ou placa"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
    </form>
  );
}
