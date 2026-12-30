import { useState } from 'react';
import { LogIn, Phone, ShieldCheck, X } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { EntradaNegada } from '@/components/consulta/EntradaNegada';
import { Botao } from '@/components/ui/Botao';
import { EscolhaDePessoa } from '@/components/ui/EscolhaDePessoa';
import type { FalhaNoRegistro } from '@/hooks/useRegistroNaPortaria';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import type { EscolhaDePessoa as Escolha } from '@/regras/escolhaDePessoa';
import { oQueDizerNoInterfone } from '@/regras/preenchimentoDaEntrada';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO, TipoPessoa } from '@/types/dto/portaria';
import { descreverValidade } from '@/utils/descreverValidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { PERGUNTAS } from './BarraDePassos';
import styles from './PodeEntrar.module.css';

interface PodeEntrarProps {
  nome: string;
  tipo: TipoPessoa;
  empresa: string;
  destino: UnidadeResponseDTO;
  autorizacao: AutorizacaoResponseDTO | null;
  escolha: Escolha;
  erroDaEscolha: string | null;
  falha: FalhaNoRegistro | null;
  enviando: boolean;
  aoMudarEscolha: (escolha: Escolha) => void;
  aoDeixarEntrar: () => void;
  aoNegar: (motivo: string | null) => void;
}

export function PodeEntrar({
  nome,
  tipo,
  empresa,
  destino,
  autorizacao,
  escolha,
  erroDaEscolha,
  falha,
  enviando,
  aoMudarEscolha,
  aoDeixarEntrar,
  aoNegar,
}: PodeEntrarProps) {
  const [negando, setNegando] = useState(false);
  const perguntaDeQuem = autorizacao ? 'Quem deixou entrar?' : 'Quem atendeu?';

  return (
    <div className={styles.podeEntrar}>
      <div className={styles.lado}>
        <header className={styles.topo}>
          <h2 tabIndex={-1} data-foco>
            {PERGUNTAS[2]}
          </h2>
          <p>{autorizacao ? 'Já tem autorização para hoje' : 'Ligue e pergunte ao morador'}</p>
        </header>
        {autorizacao ? (
          <div className={juntarClasses(styles.ligacao, styles.liberada)}>
            <p className={styles.chamada}>
              <ShieldCheck size={30} strokeWidth={2} aria-hidden="true" />
              Não precisa ligar
            </p>
            <p className={styles.fala}>
              <b>{autorizacao.quemPediu}</b> já deixou <b>{nome}</b> entrar.
            </p>
            <p className={styles.apoio}>
              Vale: {descreverValidade(autorizacao.validade, AGORA_FICTICIO)}. Se precisar, o ramal é {destino.ramal}.
            </p>
          </div>
        ) : (
          <div className={styles.ligacao}>
            <p className={styles.chamada}>
              <Phone size={30} strokeWidth={2} aria-hidden="true" />
              Ligue no ramal
            </p>
            <strong className={styles.ramal}>{destino.ramal}</strong>
            <p className={styles.apoio}>e diga:</p>
            <p className={styles.fala}>
              “<b>{nome}</b> {oQueDizerNoInterfone(tipo, empresa)}”
            </p>
          </div>
        )}
      </div>
      <div className={styles.lado}>
        <h3>{negando ? 'Não pode entrar' : perguntaDeQuem}</h3>
        {negando ? (
          <>
            <AvisoDeFalha falha={falha} />
            <EntradaNegada semTitulo enviando={enviando} aoNegar={aoNegar} aoVoltar={() => setNegando(false)} />
          </>
        ) : (
          <>
            <EscolhaDePessoa
              grande
              rotulo={perguntaDeQuem}
              rotuloDaOutra="Nome de quem deixou entrar"
              pessoas={destino.moradores.map((morador) => ({
                nome: morador.nome,
                detalhe: morador.titular ? 'Titular' : 'Mora lá',
              }))}
              escolha={escolha}
              aoMudar={aoMudarEscolha}
              erro={erroDaEscolha}
            />
            <AvisoDeFalha falha={falha} />
            <div className={styles.decisao}>
              <Botao
                variante="positive"
                tamanho="xl"
                className={styles.botao}
                icone={LogIn}
                carregando={enviando}
                onClick={aoDeixarEntrar}
              >
                Pode entrar
              </Botao>
              <Botao
                variante="secondary"
                tamanho="xl"
                className={styles.botao}
                icone={X}
                onClick={() => setNegando(true)}
              >
                Não pode entrar
              </Botao>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
