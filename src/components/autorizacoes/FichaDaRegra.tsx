import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { History, Lock, LockOpen, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PlacaDesenhada } from '@/components/comum/Placa';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useEnvio } from '@/hooks/useEnvio';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverAlvo, descreverMotivo } from '@/regras/regrasDeAcesso';
import type { RegraDeAcesso } from '@/regras/regrasDeAcesso';
import { TAMANHO_MAXIMO_DO_MOTIVO } from '@/regras/validacaoEntrada';
import { caminhoDaConsulta } from '@/routes/caminhos';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import type { BloqueioDetalhadoResponseDTO } from '@/types/dto/regrasDeAcesso';
import { escreverMomento, formatarData, formatarHora } from '@/utils/datas';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { SeloDaRegra } from './SeloDaRegra';
import styles from './Autorizacoes.module.css';

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

function useFocoNaPergunta() {
  const pergunta = useRef<HTMLDivElement>(null);
  useEffect(() => pergunta.current?.focus({ preventScroll: true }), []);
  return pergunta;
}

interface FichaProps {
  regra: RegraDeAcesso;
  hoje: string;
  campos: [string, string][];
  aoVoltar: () => void;
  children: ReactNode;
}

function Ficha({ regra, hoje, campos, aoVoltar, children }: FichaProps) {
  const { nome, placa } = regra.tipo === 'BLOQUEIO' ? regra.bloqueio : regra.autorizacao;
  return (
    <>
      <header className={styles.identificacao}>
        <div>
          <h2>{nome ?? 'Só a placa'}</h2>
          <SeloDaRegra regra={regra} hoje={hoje} />
        </div>
        {placa ? <PlacaDesenhada pequena>{placa}</PlacaDesenhada> : null}
      </header>
      <dl className={styles.campos}>
        {campos.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.rodape} onKeyDown={(evento) => (evento.key === 'Escape' ? aoVoltar() : undefined)}>
        {children}
      </div>
    </>
  );
}

interface CancelarAutorizacaoProps {
  autorizacao: AutorizacaoResponseDTO;
  hoje: string;
  aoCancelar: () => Promise<void>;
  aoVoltar: () => void;
}

export function CancelarAutorizacao({ autorizacao, hoje, aoCancelar, aoVoltar }: CancelarAutorizacaoProps) {
  const pergunta = useFocoNaPergunta();
  const { enviando, falhou, enviar } = useEnvio();
  const { nome, unidade, validade, quemPediu, registradaPor, registradaEm, alteracao, entrouEm } = autorizacao;
  const quem = (por: string, em: string) => `${por}, ${escreverMomento(em, AGORA_FICTICIO).replace(',', '').replace('às ', 'às\u00a0')}`;

  return (
    <Ficha
      regra={{ tipo: 'AUTORIZACAO', autorizacao }}
      hoje={hoje}
      aoVoltar={() => (enviando ? undefined : aoVoltar())}
      campos={[
        ['Unidade', formatarUnidade(unidade)],
        ['Quando vale', maiuscula(descreverValidade(validade, hoje))],
        ['Quem pediu', quemPediu],
        ['Registrada por', quem(registradaPor, registradaEm)],
        ...(alteracao ? [['Alterada por', quem(alteracao.por, alteracao.em)] as [string, string]] : []),
        ['Entrou hoje', entrouEm ? `Às ${formatarHora(entrouEm)}` : 'Ainda não'],
      ]}
    >
      <Aviso ref={pergunta} tom="negativo" compacto icone={X} titulo="Cancelar esta autorização?" role="alert">
        {nome} sai da lista. Para entrar, a portaria vai precisar interfonar para a{' '}
        {formatarUnidade(unidade).replaceAll(' ', '\u00a0')}.
      </Aviso>
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.respostas}>
        <Botao variante="danger" tamanho="lg" larguraTotal icone={X} carregando={enviando} onClick={() => enviar(aoCancelar)}>
          Sim, cancelar
        </Botao>
        <Botao variante="secondary" tamanho="lg" larguraTotal onClick={aoVoltar}>
          Voltar
        </Botao>
      </div>
    </Ficha>
  );
}

interface VerBloqueioProps {
  bloqueio: BloqueioDetalhadoResponseDTO;
  hoje: string;
  podeDesbloquear: boolean;
  aoDesbloquear: (motivo: string | null) => Promise<void>;
  aoVoltar: () => void;
}

export function VerBloqueio({ bloqueio, hoje, podeDesbloquear, aoDesbloquear, aoVoltar }: VerBloqueioProps) {
  const navegar = useNavigate();
  const pergunta = useFocoNaPergunta();
  const [motivo, setMotivo] = useState('');
  const { enviando, falhou, enviar } = useEnvio();
  const { nome, placa, bloqueadoPor, data, ultimaTentativa } = bloqueio;
  const alvo = nome && placa ? 'o nome e a placa' : nome ? 'o nome' : 'a placa';

  return (
    <Ficha
      regra={{ tipo: 'BLOQUEIO', bloqueio }}
      hoje={hoje}
      aoVoltar={() => (enviando ? undefined : aoVoltar())}
      campos={[
        ['Motivo', descreverMotivo(bloqueio.motivo)],
        ['O que está bloqueado', descreverAlvo(bloqueio)],
        ['Quem bloqueou', bloqueadoPor],
        ['Desde', formatarData(data)],
        [
          'Última tentativa',
          ultimaTentativa ? maiuscula(escreverMomento(ultimaTentativa, AGORA_FICTICIO)) : 'Nenhuma desde o bloqueio',
        ],
      ]}
    >
      {podeDesbloquear ? (
        <>
          <Aviso
            ref={pergunta}
            tom="negativo"
            compacto
            icone={LockOpen}
            titulo={`Desbloquear ${nome ?? `a placa ${placa}`}?`}
            role="alert"
          >
            O portão volta a aceitar {alvo}. Quem desbloqueou, a data e a hora ficam gravados.
          </Aviso>
          <CampoTexto
            rotulo="Por que está desbloqueando?"
            opcional
            placeholder="Escreva o motivo"
            maxLength={TAMANHO_MAXIMO_DO_MOTIVO}
            autoComplete="off"
            value={motivo}
            onChange={(evento) => setMotivo(evento.target.value)}
          />
          <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
          <div className={styles.respostas}>
            <Botao
              variante="danger"
              tamanho="lg"
              larguraTotal
              icone={LockOpen}
              carregando={enviando}
              onClick={() => enviar(() => aoDesbloquear(motivo.trim() || null))}
            >
              Sim, desbloquear
            </Botao>
            <Botao variante="secondary" tamanho="lg" larguraTotal onClick={aoVoltar}>
              Voltar
            </Botao>
          </div>
        </>
      ) : (
        <>
          <Aviso ref={pergunta} tom="neutro" icone={Lock} titulo="Só o síndico pode desbloquear." />
          <Botao
            variante="secondary"
            tamanho="lg"
            larguraTotal
            icone={History}
            onClick={() => navegar(caminhoDaConsulta(nome ?? placa ?? ''))}
          >
            Ver o histórico na Consulta
          </Botao>
        </>
      )}
    </Ficha>
  );
}
