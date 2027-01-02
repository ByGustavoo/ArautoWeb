import { Building2, CalendarCheck, MessageSquareText, ShieldCheck, Undo2, UserRoundCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Osso } from '@/components/ui/Esqueleto';
import trilha from '@/components/ui/Trilha.module.css';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { escolherFormatoDoCartao } from '@/regras/cartoesDaLista';
import type { ColunasDoCartao, TamanhoDaArea } from '@/regras/cartoesDaLista';
import { agruparPorHora, descreverTipo, listarCamposDoRegistro } from '@/regras/entradas';
import type { NomeDoCampo } from '@/regras/entradas';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { IconeDaEntrada } from './IconeDaEntrada';
import { PlacaDaEntrada } from './PlacaDaEntrada';
import { SeloDaEntrada } from './SeloDaEntrada';
import styles from './LinhaDoTempo.module.css';

const HORAS_CARREGANDO = [2, 3, 3, 2];

const COLUNAS: Record<ColunasDoCartao, string | undefined> = {
  1: styles.umaColuna,
  2: styles.duasColunas,
  3: styles.tresColunas,
  4: styles.quatroColunas,
};

const CLASSES_DOS_CAMPOS: Partial<Record<NomeDoCampo, string>> = {
  motivo: styles.largo,
  autorizacao: styles.autorizacao,
};

const ICONES_DOS_CAMPOS: Record<NomeDoCampo, LucideIcon> = {
  motivo: MessageSquareText,
  unidade: Building2,
  autorizacao: CalendarCheck,
  liberou: UserRoundCheck,
  porteiro: ShieldCheck,
  anulou: Undo2,
};

interface LinhaDoTempoProps {
  entradas: RegistroDeEntradaResponseDTO[];
  idEscolhida: number | null;
  areaParaEncher: TamanhoDaArea | null;
  aoEscolher: (id: number) => void;
}

export function LinhaDoTempo({ entradas, idEscolhida, areaParaEncher, aoEscolher }: LinhaDoTempoProps) {
  const horas = agruparPorHora(entradas);
  const formato = areaParaEncher ? escolherFormatoDoCartao(areaParaEncher, entradas.length, horas.length) : null;

  return (
    <div
      className={juntarClasses(
        trilha.trilha,
        areaParaEncher && styles.cheia,
        formato && styles.emCartoes,
        formato?.folgado && styles.folgado,
        formato && COLUNAS[formato.colunas],
      )}
    >
      {horas.map(({ hora, entradas: daHora }) => (
        <section key={hora} className={trilha.grupo} style={areaParaEncher ? { flexGrow: daHora.length } : undefined}>
          <header className={trilha.marca} data-revela>
            <h2>{hora}</h2>
            <p>
              {daHora.length} {daHora.length === 1 ? 'registro' : 'registros'}
            </p>
          </header>
          <ul className={trilha.fio}>
            {daHora.map((entrada) => (
              <Registro
                key={entrada.id}
                entrada={entrada}
                escolhida={entrada.id === idEscolhida}
                comCampos={formato !== null}
                aoEscolher={() => aoEscolher(entrada.id)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

interface RegistroProps {
  entrada: RegistroDeEntradaResponseDTO;
  escolhida: boolean;
  comCampos: boolean;
  aoEscolher: () => void;
}

function Registro({ entrada, escolhida, comCampos, aoEscolher }: RegistroProps) {
  const { nome, dataHora, placa, situacao } = entrada;

  return (
    <li
      className={juntarClasses(
        trilha.registro,
        escolhida && trilha.escolhida,
        situacao === 'ANULADA' && styles.anulada,
      )}
    >
      <IconeDaEntrada entrada={entrada} className={trilha.icone} />
      <article className={juntarClasses(trilha.caixa, styles.caixa)}>
        <time dateTime={dataHora}>{formatarHora(dataHora)}</time>
        <div className={trilha.quem}>
          <button type="button" className={trilha.nome} aria-current={escolhida || undefined} onClick={aoEscolher}>
            {nome}
          </button>
          <p>{descreverTipo(entrada)}</p>
          {placa ? (
            <div className={styles.placaJunto}>
              <PlacaDaEntrada>{placa}</PlacaDaEntrada>
            </div>
          ) : null}
          {situacao === 'REGISTRADA' || comCampos ? null : (
            <div className={styles.seloJunto}>
              <SeloDaEntrada situacao={situacao} />
            </div>
          )}
        </div>
        <div className={styles.placa}>{placa ? <PlacaDaEntrada>{placa}</PlacaDaEntrada> : null}</div>
        {comCampos ? <CamposDoRegistro entrada={entrada} /> : <FimDaLinha entrada={entrada} />}
      </article>
    </li>
  );
}

function FimDaLinha({ entrada }: { entrada: RegistroDeEntradaResponseDTO }) {
  const { unidade, liberadoPor, situacao } = entrada;

  return (
    <>
      <div className={styles.liberou}>
        {situacao !== 'REGISTRADA' ? (
          <SeloDaEntrada situacao={situacao} />
        ) : liberadoPor ? (
          <>
            <span className="visually-hidden">Quem deixou entrar: </span>
            {liberadoPor}
          </>
        ) : null}
      </div>
      <strong className={styles.unidade}>{unidade ? formatarUnidade(unidade) : null}</strong>
    </>
  );
}

function CamposDoRegistro({ entrada }: { entrada: RegistroDeEntradaResponseDTO }) {
  return (
    <dl className={styles.campos}>
      {listarCamposDoRegistro(entrada, AGORA_FICTICIO).map(({ campo, rotulo, valor }) => {
        const Icone = ICONES_DOS_CAMPOS[campo];
        return (
          <div key={campo} className={CLASSES_DOS_CAMPOS[campo]}>
            <Icone size={26} strokeWidth={1.8} aria-hidden="true" />
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function LinhaDoTempoCarregando() {
  return (
    <div className={trilha.trilha}>
      {HORAS_CARREGANDO.map((registros, hora) => (
        <section key={hora} className={trilha.grupo}>
          <header className={trilha.marca}>
            <h2>
              <Osso largura={44} />
            </h2>
            <p>
              <Osso largura={72} />
            </p>
          </header>
          <ul className={trilha.fio}>
            {Array.from({ length: registros }, (_, linha) => (
              <li key={linha} className={trilha.registro}>
                <Osso largura={40} altura={40} className={trilha.redondo} />
                <article className={juntarClasses(trilha.caixa, styles.caixa)}>
                  <Osso largura={44} />
                  <div className={trilha.quem}>
                    <Osso largura={variar(linha + hora, 92, 138)} />
                    <p>
                      <Osso largura={variar(linha + hora + 1, 66, 150)} />
                    </p>
                  </div>
                  <div className={styles.placa}>{linha % 2 === 0 ? <Osso largura={96} /> : null}</div>
                  <div className={styles.liberou}>
                    <Osso largura={variar(linha + hora + 3, 76, 116)} />
                  </div>
                  <strong className={styles.unidade}>
                    <Osso largura={58} />
                  </strong>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
