import { useId } from 'react';
import { ChevronDown, LogOut, NotebookPen, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useResumo } from '@/providers/ProvedorResumo';
import { useSessao } from '@/providers/ProvedorSessao';
import { calcularAndamento, descreverTempoRestante } from '@/regras/turno';
import { caminhos } from '@/routes/caminhos';
import type { ResumoPortariaResponseDTO, TurnoResponseDTO } from '@/types/dto/portaria';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { formatarHoraCurta } from '@/utils/datas';
import { iniciais } from '@/utils/iniciais';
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
        <span className={styles.iniciais}>{iniciais(usuario.nome)}</span>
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
                {turno.porteiro} está no turno até {formatarHoraCurta(turno.fim)}.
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
  const { percentual, minutosRestantes } = calcularAndamento(turno.inicio, turno.fim, AGORA_FICTICIO);
  const proximo = turno.proximoPorteiro ? ` — ${turno.proximoPorteiro} assume depois` : '';

  return (
    <section className={styles.turno} aria-labelledby={idDoTitulo}>
      <header className={styles.tituloDoTurno}>
        <h2 id={idDoTitulo}>Seu turno</h2>
        <span>
          {formatarHoraCurta(turno.inicio)} às {formatarHoraCurta(turno.fim)}
        </span>
      </header>
      <div className={styles.barra} aria-hidden="true">
        <span style={{ width: `${percentual}%` }} />
      </div>
      <p className={styles.explicacao}>
        {descreverTempoRestante(minutosRestantes)}
        {proximo}
      </p>
      <ul className={styles.pendencias}>
        <li>
          <Package size={16} strokeWidth={2} aria-hidden="true" />
          {contar(resumo.encomendasPendentes, 'encomenda pendente', 'encomendas pendentes')}
        </li>
        <li>
          <NotebookPen size={16} strokeWidth={2} aria-hidden="true" />
          {contar(resumo.recadosEmAberto, 'recado em aberto', 'recados em aberto')}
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
