import { useRef } from 'react';
import { Ban, History, Undo2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PlacaDesenhada } from '@/components/comum/Placa';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { Osso } from '@/components/ui/Esqueleto';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useSessao } from '@/providers/ProvedorSessao';
import { descreverQuandoAnulou, situacaoDaAnulacao } from '@/regras/entradas';
import { caminhoDaConsulta } from '@/routes/caminhos';
import { anularEntrada } from '@/services/entradasService';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { formatarHora } from '@/utils/datas';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { AnularEntrada } from './AnularEntrada';
import styles from './Entradas.module.css';

const CAMPOS_CARREGANDO = 4;

function descreverMomento({ tipo, empresa, dataHora, situacao }: RegistroDeEntradaResponseDTO): string {
  const papel = tipo === 'VISITANTE' ? 'Visitante' : ['Entregador', empresa].filter(Boolean).join(', ');
  return `${papel}, ${situacao === 'NEGADA' ? 'tentou entrar' : 'entrou'} às\u00a0${formatarHora(dataHora)}`;
}

function descreverAutorizacao({ autorizacao }: RegistroDeEntradaResponseDTO): string {
  if (!autorizacao) return 'Sem autorização';
  const validade = descreverValidade(autorizacao.validade, AGORA_FICTICIO);
  return validade.charAt(0).toUpperCase() + validade.slice(1);
}

interface DetalheDaEntradaProps {
  entrada: RegistroDeEntradaResponseDTO;
  aoAnular: () => Promise<void>;
}

export function DetalheDaEntrada({ entrada, aoAnular }: DetalheDaEntradaProps) {
  const { usuario } = useSessao();
  const navegar = useNavigate();
  const avisoDeAnulada = useRef<HTMLDivElement>(null);
  const { id, nome, placa, unidade, liberadoPor, porteiro, situacao, motivo, anulacao } = entrada;
  const negada = situacao === 'NEGADA';
  const campos = [
    ['Unidade', unidade ? formatarUnidade(unidade) : 'Não informada'],
    ...(negada
      ? []
      : [
          ['Quem deixou entrar', liberadoPor ?? 'Não informado'],
          ['Autorização', descreverAutorizacao(entrada)],
        ]),
    ['Porteiro que registrou', porteiro],
  ];

  const anular = async () => {
    if (!usuario) return;
    await anularEntrada(id, usuario);
    await aoAnular();
    requestAnimationFrame(() => {
      avisoDeAnulada.current?.focus({ preventScroll: true });
      avisoDeAnulada.current?.scrollIntoView({ block: 'nearest' });
    });
  };

  return (
    <>
      <header className={styles.identificacao}>
        <div>
          <h2 className={juntarClasses(situacao === 'ANULADA' && styles.nomeRiscado)}>{nome}</h2>
          <p>{descreverMomento(entrada)}</p>
        </div>
        {placa ? <PlacaDesenhada pequena>{placa}</PlacaDesenhada> : null}
      </header>
      {negada ? (
        <Aviso tom="negativo" compacto icone={Ban} titulo="Não entrou">
          {motivo ? motivo.replace(/[^.!?]$/, '$&.') : null}
        </Aviso>
      ) : null}
      {anulacao ? (
        <Aviso
          ref={avisoDeAnulada}
          tom="neutro"
          compacto
          icone={Undo2}
          titulo={descreverQuandoAnulou(anulacao.em, entrada.dataHora)}
        >
          {anulacao.por} anulou. Não conta nos totais do dia.
        </Aviso>
      ) : null}
      <dl className={styles.campos}>
        {campos.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      {situacao === 'REGISTRADA' ? (
        usuario ? (
          <AnularEntrada situacao={situacaoDaAnulacao(entrada, usuario, AGORA_FICTICIO)} aoAnular={anular} />
        ) : null
      ) : (
        <div className={styles.rodape}>
          <Botao
            variante="secondary"
            tamanho="lg"
            larguraTotal
            icone={History}
            onClick={() => navegar(caminhoDaConsulta(nome))}
          >
            Ver o histórico na Consulta
          </Botao>
        </div>
      )}
    </>
  );
}

export function DetalheCarregando() {
  return (
    <>
      <header className={styles.identificacao}>
        <div>
          <h2>
            <Osso largura={172} />
          </h2>
          <p>
            <Osso largura={150} />
          </p>
        </div>
        <Osso largura={118} altura={48} />
      </header>
      <dl className={styles.campos}>
        {Array.from({ length: CAMPOS_CARREGANDO }, (_, linha) => (
          <div key={linha}>
            <dt>
              <Osso largura={variar(linha, 56, 92)} />
            </dt>
            <dd>
              <Osso largura={variar(linha + 2, 60, 116)} />
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.rodape}>
        <Osso largura="100%" altura={52} />
      </div>
    </>
  );
}
