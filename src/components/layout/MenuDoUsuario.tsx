import { useId } from 'react';
import { ChevronDown, LogOut, NotebookPen, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { Iniciais } from '@/components/ui/Iniciais';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { useResumo } from '@/providers/ProvedorResumo';
import { useSessao } from '@/providers/ProvedorSessao';
import { caminhos } from '@/routes/caminhos';
import type { ResumoPortariaResponseDTO, TurnoResponseDTO } from '@/types/dto/portaria';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarHora } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './MenuDoUsuario.module.css';

export function MenuDoUsuario({ usuario }: { usuario: UsuarioResponseDTO }) {
  const { aberto, area, botao, painel, aoSairDoFoco, alternar, fechar } = usePainelFlutuante();
  const { sair } = useSessao();
  const navegar = useNavigate();
  const resumo = useResumo();
  const descricao = [usuario.cargo, usuario.turno].filter(Boolean).join(', ');
  const turno = usuario.perfil === 'PORTEIRO' ? resumo?.turnoAtual : null;

  const passarTurno = () => {
    fechar();
    navegar(caminhos.passagemDeTurno);
  };

  return (
    <div ref={area} className={styles.area} onBlur={aoSairDoFoco}>
      <button
        ref={botao}
        type="button"
        className={styles.usuario}
        onClick={alternar}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-label={`Menu de ${usuario.nome}, ${descricao}`}
      >
        <Iniciais nome={usuario.nome} />
        <span className={styles.identidade}>
          <span className={styles.nome}>{usuario.nome}</span>
          <small>{descricao}</small>
        </span>
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </button>

      {aberto ? (
        <div
          ref={painel}
          className={juntarClasses(styles.painel, !turno && styles.painelCurto)}
          role="dialog"
          aria-label={`Menu de ${usuario.nome}`}
          tabIndex={-1}
        >
          <p className={styles.quem}>
            <strong>{usuario.nome}</strong>
            <span>{descricao}</span>
          </p>
          {turno && resumo ? (
            turno.idPorteiro === usuario.id ? (
              <SeuTurno turno={turno} resumo={resumo} aoPassar={passarTurno} />
            ) : (
              <p className={juntarClasses(styles.turno, styles.explicacao)}>
                {turno.porteiro} está na portaria agora.
              </p>
            )
          ) : null}
          <button type="button" className={styles.sair} onClick={sair}>
            <LogOut size={18} strokeWidth={2} aria-hidden="true" />
            Sair
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface SeuTurnoProps {
  turno: TurnoResponseDTO;
  resumo: ResumoPortariaResponseDTO;
  aoPassar: () => void;
}

function SeuTurno({ turno, resumo, aoPassar }: SeuTurnoProps) {
  const idDoTitulo = useId();

  return (
    <section className={styles.turno} aria-labelledby={idDoTitulo}>
      <header className={styles.tituloDoTurno}>
        <h2 id={idDoTitulo}>Seu turno</h2>
        <span>Desde {formatarHora(turno.inicio)}</span>
      </header>
      <ul className={styles.pendencias}>
        <li>
          <Package size={16} strokeWidth={2} aria-hidden="true" />
          {contar(resumo.encomendasPendentes, 'encomenda para retirar', 'encomendas para retirar')}
        </li>
        <li>
          <NotebookPen size={16} strokeWidth={2} aria-hidden="true" />
          {contar(resumo.recadosEmAberto, 'recado para resolver', 'recados para resolver')}
        </li>
      </ul>
      <Botao larguraTotal onClick={aoPassar}>
        Passar o turno
      </Botao>
    </section>
  );
}

function contar(total: number, singular: string, plural: string): string {
  if (total === 0) return `Nenhum${singular.startsWith('encomenda') ? 'a' : ''} ${singular}`;
  return `${total} ${total === 1 ? singular : plural}`;
}
