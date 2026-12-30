import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Menu, Moon, Plus, Search, Sun } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { useAgora } from '@/hooks/useAgora';
import { useBuscaNoPortao } from '@/hooks/useBuscaNoPortao';
import { useConsultaMidia } from '@/hooks/useConsultaMidia';
import { useTema } from '@/providers/ProvedorTema';
import { caminhos } from '@/routes/caminhos';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarDiaCurto, formatarDiaPorExtenso, formatarHora } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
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
  const agora = useAgora();
  const temBusca = pathname !== caminhos.portaria;
  const IconeDoTema = tema === 'dark' ? Sun : Moon;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button type="button" className={styles.menuButton} onClick={aoAbrirMenu} aria-label="Abrir menu">
          <Menu size={20} strokeWidth={2} />
        </button>

        <time className={juntarClasses(styles.agora, temBusca && styles.agoraComBusca)} dateTime={agora}>
          <strong>{formatarHora(agora)}</strong>
          <span className={styles.dia}>{formatarDiaPorExtenso(agora)}</span>
          <span className={styles.diaCurto}>{formatarDiaCurto(agora)}</span>
        </time>

        {temBusca ? <BuscaDoCabecalho key={pathname} /> : null}

        <div className={styles.actions}>
          <Botao
            className={styles.botaoDeEntrada}
            tamanho="sm"
            icone={Plus}
            aria-label="Registrar entrada"
            onClick={() => navegar(caminhos.registrarEntrada)}
          >
            <span className={styles.rotuloDoBotao}>Registrar entrada</span>
          </Botao>

          <span className={styles.divisoria} aria-hidden="true" />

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
        </div>
      </div>
    </header>
  );
}

function BuscaDoCabecalho() {
  const [parametros] = useSearchParams();
  const estreita = useConsultaMidia('(max-width: 479px)');
  const { busca, setBusca, campo, enviar } = useBuscaNoPortao(parametros.get('busca') ?? '');

  return (
    <form className={styles.busca} role="search" onSubmit={enviar}>
      <Search size={16} strokeWidth={2} aria-hidden="true" />
      <input
        ref={campo}
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
        placeholder={estreita ? 'Buscar' : 'Buscar nome ou placa'}
        aria-label="Buscar nome ou placa"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
    </form>
  );
}
