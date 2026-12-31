import type { LucideIcon } from 'lucide-react';
import { ChevronDown, ChevronRight, LogOut, NotebookPen, Package } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { Iniciais } from '@/components/ui/Iniciais';
import { usePainelFlutuante } from '@/hooks/usePainelFlutuante';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useResumo } from '@/providers/ProvedorResumo';
import { useSessao } from '@/providers/ProvedorSessao';
import { descreverEncomendas, descreverRecados } from '@/regras/pendenciasDoTurno';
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
  const estaNaPortaria = turno?.idPorteiro === usuario.id;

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
          {turno && resumo && estaNaPortaria ? (
            <SeuTurno turno={turno} resumo={resumo} aoAbrirTela={fechar} aoPassar={passarTurno} aoSair={sair} />
          ) : (
            <>
              {turno ? <p className={styles.explicacao}>{turno.porteiro} está na portaria agora.</p> : null}
              <button type="button" className={styles.sair} onClick={sair}>
                <LogOut size={18} strokeWidth={2} aria-hidden="true" />
                Sair
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

interface SeuTurnoProps {
  turno: TurnoResponseDTO;
  resumo: ResumoPortariaResponseDTO;
  aoAbrirTela: () => void;
  aoPassar: () => void;
  aoSair: () => void;
}

function SeuTurno({ turno, resumo, aoAbrirTela, aoPassar, aoSair }: SeuTurnoProps) {
  return (
    <>
      <p className={styles.estado}>Na portaria desde as {formatarHora(turno.inicio)}</p>
      <nav className={styles.pendencias} aria-label="Pendências do seu turno">
        <Pendencia
          icone={NotebookPen}
          destino={caminhos.passagemDeTurno}
          aoAbrir={aoAbrirTela}
          {...descreverRecados(resumo, AGORA_FICTICIO)}
        />
        <Pendencia
          icone={Package}
          destino={caminhos.encomendas}
          aoAbrir={aoAbrirTela}
          emAtencao
          {...descreverEncomendas(resumo.encomendasPendentes, resumo.encomendasParadas.length)}
        />
      </nav>
      <footer className={styles.rodape}>
        <Botao variante="secondary" icone={LogOut} onClick={aoSair}>
          Sair
        </Botao>
        <Botao onClick={aoPassar}>Passar o turno</Botao>
      </footer>
    </>
  );
}

interface PendenciaProps {
  icone: LucideIcon;
  titulo: string;
  detalhe: string | null;
  destino: string;
  emAtencao?: boolean;
  aoAbrir: () => void;
}

function Pendencia({ icone: Icone, titulo, detalhe, destino, emAtencao = false, aoAbrir }: PendenciaProps) {
  return (
    <Link className={styles.pendencia} to={destino} onClick={aoAbrir}>
      <span className={styles.icone}>
        <Icone size={20} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className={styles.texto}>
        <span className={styles.titulo}>{titulo}</span>
        {detalhe ? <small className={juntarClasses(emAtencao && styles.atencao)}>{detalhe}</small> : null}
      </span>
      <ChevronRight className={styles.seta} size={18} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}
