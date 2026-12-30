import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, CircleCheck, ListTodo, Lock, Package, ShieldCheck, UserPlus } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { BotaoDaPessoa } from '@/components/ui/BotaoDaPessoa';
import { Osso } from '@/components/ui/Esqueleto';
import { useEnvio } from '@/hooks/useEnvio';
import { descreverPendencias, explicarQuemPassa } from '@/regras/passagemDeTurno';
import type { PassagemDeTurnoResponseDTO } from '@/types/dto/passagemDeTurno';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Passagem.module.css';

const NOTA = 'Os recados que faltam resolver passam sozinhos para o próximo turno, até alguém marcar como resolvido.';
const PENDENCIAS = [
  { icone: ListTodo, largura: 132 },
  { icone: ShieldCheck, largura: 236 },
  { icone: Package, largura: 272 },
];
const PESSOAS_EM_UMA_COLUNA = 3;
const PESSOAS_COM_AS_PENDENCIAS = 6;
const PESSOAS_EM_BOTOES_ALTOS = 10;

interface ProximoTurnoProps {
  passagem: PassagemDeTurnoResponseDTO;
  podePassar: boolean;
  quemPassou: string | null;
  escolhendo: boolean;
  aoAbrirEscolha: () => void;
  aoVoltar: () => void;
  aoEscolher: (idUsuario: string) => Promise<void>;
}

export function ProximoTurno({ passagem, quemPassou, escolhendo, aoVoltar, ...resto }: ProximoTurnoProps) {
  const [voltou, setVoltou] = useState(false);

  if (escolhendo) {
    return (
      <EscolhaDeQuemAssume
        passagem={passagem}
        aoVoltar={() => {
          setVoltou(true);
          aoVoltar();
        }}
        aoEscolher={resto.aoEscolher}
      />
    );
  }
  return <OQueFicaParaOProximo passagem={passagem} quemPassou={quemPassou} focarNoBotao={voltou} {...resto} />;
}

function Pendencias({ passagem }: { passagem: PassagemDeTurnoResponseDTO }) {
  const { recados, autorizados, encomendas } = descreverPendencias(passagem);
  return (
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
  );
}

interface OQueFicaProps extends Pick<ProximoTurnoProps, 'passagem' | 'podePassar' | 'quemPassou' | 'aoAbrirEscolha'> {
  focarNoBotao: boolean;
}

function OQueFicaParaOProximo({ passagem, podePassar, quemPassou, focarNoBotao, aoAbrirEscolha }: OQueFicaProps) {
  const recebimento = useRef<HTMLDivElement>(null);
  const botaoPassar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focarNoBotao) botaoPassar.current?.focus();
    else recebimento.current?.focus({ preventScroll: true });
  }, [focarNoBotao]);

  return (
    <section className={styles.proximo} aria-labelledby="titulo-do-proximo">
      <h2 id="titulo-do-proximo">O que o próximo turno vai receber</h2>
      <Pendencias passagem={passagem} />
      <p className={styles.nota}>{NOTA}</p>
      <div className={styles.rodape}>
        {quemPassou && podePassar ? (
          <Aviso
            ref={recebimento}
            tom="positivo"
            compacto
            icone={CircleCheck}
            titulo="Você está na portaria agora"
            role="status"
          >
            {quemPassou} passou o turno para você.
          </Aviso>
        ) : null}
        {podePassar ? (
          <Botao ref={botaoPassar} tamanho="lg" larguraTotal icone={ArrowLeftRight} onClick={aoAbrirEscolha}>
            Passar o turno
          </Botao>
        ) : (
          <Aviso tom="neutro" icone={Lock} titulo={explicarQuemPassa(passagem.turno)} />
        )}
      </div>
    </section>
  );
}

type EscolhaProps = Pick<ProximoTurnoProps, 'passagem' | 'aoVoltar' | 'aoEscolher'>;

function EscolhaDeQuemAssume({ passagem, aoVoltar, aoEscolher }: EscolhaProps) {
  const { quemPodeAssumir } = passagem;
  const area = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const { enviando, falhou, enviar } = useEnvio();

  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    area.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  const voltar = () => (enviando ? undefined : aoVoltar());

  const escolher = (id: string) => {
    if (enviando) return;
    setEscolhida(id);
    void enviar(() => aoEscolher(id));
  };

  return (
    <section
      ref={area}
      className={juntarClasses(styles.proximo, styles.escolha)}
      aria-labelledby="titulo-da-escolha"
      onKeyDown={(evento) => (evento.key === 'Escape' ? voltar() : undefined)}
    >
      <h2 ref={titulo} id="titulo-da-escolha" tabIndex={-1}>
        Quem vai ficar na portaria agora?
      </h2>
      {quemPodeAssumir.length > 0 ? (
        <>
          <p className={styles.explicacao}>
            Toque no nome. O que for feito daqui para a frente fica no nome dessa pessoa.
          </p>
          <ul
            className={juntarClasses(
              styles.pessoas,
              quemPodeAssumir.length > PESSOAS_EM_UMA_COLUNA && styles.emColunas,
              quemPodeAssumir.length > PESSOAS_EM_BOTOES_ALTOS && styles.baixos,
            )}
          >
            {quemPodeAssumir.map(({ id, nome }) => (
              <li key={id}>
                <BotaoDaPessoa
                  nome={nome}
                  escolhida={id === escolhida && !falhou}
                  aoClicar={() => escolher(id)}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Aviso tom="neutro" icone={UserPlus} titulo="Não há outro porteiro no sistema">
          <p>O síndico pode colocar mais pessoas em Usuários.</p>
        </Aviso>
      )}
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      {quemPodeAssumir.length <= PESSOAS_COM_AS_PENDENCIAS ? (
        <>
          <h3>O que fica para resolver</h3>
          <Pendencias passagem={passagem} />
        </>
      ) : null}
      <div className={styles.rodape}>
        <Botao variante="secondary" tamanho="lg" larguraTotal disabled={enviando} onClick={voltar}>
          Voltar
        </Botao>
      </div>
    </section>
  );
}

export function ProximoTurnoCarregando() {
  return (
    <section className={styles.proximo}>
      <h2>O que o próximo turno vai receber</h2>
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
