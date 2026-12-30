import { useEffect, useRef } from 'react';
import { ArrowLeftRight, ListTodo, Lock, Package, ShieldCheck } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { useEnvio } from '@/hooks/useEnvio';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverFimDoTurno, descreverPendencias, primeiroNome } from '@/regras/passagemDeTurno';
import type { PassagemDeTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import styles from './Passagem.module.css';

const NOTA = 'Os recados que faltam resolver passam sozinhos para o próximo turno, até alguém marcar como resolvido.';
const PENDENCIAS = [
  { icone: ListTodo, largura: 132 },
  { icone: ShieldCheck, largura: 236 },
  { icone: Package, largura: 272 },
];

interface ProximoTurnoProps {
  passagem: PassagemDeTurnoResponseDTO;
  podePassar: boolean;
  perguntando: boolean;
  aoPerguntar: () => void;
  aoVoltar: () => void;
  aoPassar: () => Promise<void>;
}

export function ProximoTurno({ passagem, podePassar, perguntando, aoPerguntar, aoVoltar, aoPassar }: ProximoTurnoProps) {
  const { turno } = passagem;
  const { porteiro, proximoPorteiro } = turno;
  const pergunta = useRef<HTMLDivElement>(null);
  const botaoPassar = useRef<HTMLButtonElement>(null);
  const { enviando, falhou, enviar } = useEnvio();
  const { recados, autorizados, encomendas } = descreverPendencias(passagem);
  const quem = proximoPorteiro ? primeiroNome(proximoPorteiro) : null;

  useEffect(() => {
    if (!perguntando) return;
    pergunta.current?.focus({ preventScroll: true });
    pergunta.current?.scrollIntoView({ block: 'nearest' });
  }, [perguntando]);

  const voltar = () => {
    if (enviando) return;
    aoVoltar();
    requestAnimationFrame(() => botaoPassar.current?.focus());
  };

  return (
    <section className={styles.proximo} aria-labelledby="titulo-do-proximo">
      <h2 id="titulo-do-proximo">O que {quem ?? 'o próximo turno'} vai receber</h2>
      <ul className={styles.pendencias}>
        <li>
          <ListTodo size={18} strokeWidth={2} aria-hidden="true" />
          {recados}
        </li>
        <li>
          <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" />
          {autorizados}
        </li>
        <li>
          <Package size={18} strokeWidth={2} aria-hidden="true" />
          {encomendas}
        </li>
      </ul>
      {perguntando ? null : (
        <p className={styles.nota}>{NOTA}</p>
      )}

      <div
        className={styles.rodape}
        onKeyDown={(evento) => (perguntando && evento.key === 'Escape' ? voltar() : undefined)}
      >
        {!podePassar ? (
          <Aviso tom="neutro" icone={Lock} titulo={`Só quem está no turno pode passar. Agora é ${porteiro}.`} />
        ) : perguntando ? (
          <>
            <Aviso
              ref={pergunta}
              tom="destaque"
              compacto
              icone={ArrowLeftRight}
              titulo={proximoPorteiro ? `Passar o turno para ${proximoPorteiro}?` : 'Passar o turno?'}
              role="alert"
            >
              {descreverFimDoTurno(turno, AGORA_FICTICIO)} Ao confirmar, você sai do sistema e{' '}
              {quem ?? 'quem assumir'} entra com o próprio usuário.
            </Aviso>
            <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
            <Botao tamanho="lg" larguraTotal icone={ArrowLeftRight} carregando={enviando} onClick={() => enviar(aoPassar)}>
              Sim, passar o turno
            </Botao>
            <Botao variante="secondary" tamanho="lg" larguraTotal onClick={voltar}>
              Voltar
            </Botao>
          </>
        ) : (
          <Botao ref={botaoPassar} tamanho="lg" larguraTotal icone={ArrowLeftRight} onClick={aoPerguntar}>
            Passar o turno
          </Botao>
        )}
      </div>
    </section>
  );
}

export function ProximoTurnoCarregando() {
  return (
    <section className={styles.proximo}>
      <h2>
        <Osso largura={224} />
      </h2>
      <ul className={styles.pendencias}>
        {PENDENCIAS.map(({ icone: Icone, largura }) => (
          <li key={largura}>
            <Icone size={18} strokeWidth={2} />
            <Osso largura={largura} />
          </li>
        ))}
      </ul>
      <p className={styles.nota}>{NOTA}</p>
      <div className={styles.rodape}>
        <Osso largura="100%" altura={52} />
      </div>
    </section>
  );
}
