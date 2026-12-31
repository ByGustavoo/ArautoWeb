import { useRef } from 'react';
import { Ban, Building2, CalendarCheck, History, Package, ShieldCheck, Undo2, UserRound, UserRoundCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { CamposCarregando, CamposDoDetalhe } from '@/components/ui/CamposDoDetalhe';
import type { CampoDoDetalhe } from '@/components/ui/CamposDoDetalhe';
import { Osso } from '@/components/ui/Esqueleto';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useSessao } from '@/providers/ProvedorSessao';
import { descreverQuandoAnulou, descreverTipo, situacaoDaAnulacao, tomDaEntrada } from '@/regras/entradas';
import { caminhoDaConsulta } from '@/routes/caminhos';
import { anularEntrada } from '@/services/entradasService';
import type { RegistroDeEntradaResponseDTO } from '@/types/dto/entradas';
import { escreverMomento } from '@/utils/datas';
import { descreverValidade } from '@/utils/descreverValidade';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { AnularEntrada } from './AnularEntrada';
import { IconeDaEntrada } from './IconeDaEntrada';
import { PlacaDaEntrada } from './PlacaDaEntrada';
import styles from './DetalheDaEntrada.module.css';
import tons from './Tons.module.css';

const CAMPOS_CARREGANDO = 4;

function descreverMomento({ dataHora, situacao }: RegistroDeEntradaResponseDTO): string {
  const verbo = situacao === 'NEGADA' ? 'Tentou entrar' : 'Entrou';
  return `${verbo} ${escreverMomento(dataHora, AGORA_FICTICIO)}`;
}

function descreverAutorizacao({ autorizacao }: RegistroDeEntradaResponseDTO): string {
  if (!autorizacao) return 'Sem autorização';
  const validade = descreverValidade(autorizacao.validade, AGORA_FICTICIO);
  return validade.charAt(0).toUpperCase() + validade.slice(1);
}

interface DetalheDaEntradaProps {
  entrada: RegistroDeEntradaResponseDTO;
  aviso: string | null;
  aoEscolher: () => void;
  aoAnular: () => Promise<void>;
}

export function DetalheDaEntrada({ entrada, aviso, aoEscolher, aoAnular }: DetalheDaEntradaProps) {
  const { usuario } = useSessao();
  const navegar = useNavigate();
  const avisoDeAnulada = useRef<HTMLDivElement>(null);
  const { id, nome, placa, unidade, liberadoPor, porteiro, situacao, motivo, anulacao } = entrada;
  const negada = situacao === 'NEGADA';
  const IconeDoTipo = entrada.tipo === 'VISITANTE' ? UserRound : Package;
  const quemLiberou: CampoDoDetalhe[] = [
    { icone: CalendarCheck, rotulo: 'Autorização', valor: descreverAutorizacao(entrada) },
    { icone: UserRoundCheck, rotulo: 'Quem deixou entrar', valor: liberadoPor ?? 'Não informado' },
  ];
  const campos: CampoDoDetalhe[] = [
    { icone: Building2, rotulo: 'Unidade', valor: unidade ? formatarUnidade(unidade) : 'Não informada' },
    ...(negada ? [] : quemLiberou),
    { icone: ShieldCheck, rotulo: 'Porteiro que registrou', valor: porteiro },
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
      <header className={styles.cracha}>
        <p className={juntarClasses(styles.faixa, tons[tomDaEntrada(entrada)])}>
          <span>
            <IconeDoTipo size={17} strokeWidth={2} aria-hidden="true" />
            {descreverTipo(entrada)}
          </span>
        </p>
        <IconeDaEntrada entrada={entrada} grande className={styles.retrato} />
        {aviso ? <p className={styles.recente}>{aviso}</p> : null}
        <h2 className={juntarClasses(situacao === 'ANULADA' && styles.nomeRiscado)}>{nome}</h2>
        <p className={styles.momento}>{descreverMomento(entrada)}</p>
        {placa ? <PlacaDaEntrada grande>{placa}</PlacaDaEntrada> : null}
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
      <CamposDoDetalhe campos={campos} />
      {situacao === 'REGISTRADA' ? (
        usuario ? (
          <AnularEntrada
            situacao={situacaoDaAnulacao(entrada, usuario, AGORA_FICTICIO)}
            aoPerguntar={aoEscolher}
            aoAnular={anular}
          />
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
      <header className={styles.cracha}>
        <Osso className={styles.faixaCarregando} />
        <Osso largura={88} altura={88} className={styles.retrato} />
        <p className={styles.recente}>
          <Osso largura={150} />
        </p>
        <h2>
          <Osso largura={184} />
        </h2>
        <p className={styles.momento}>
          <Osso largura={150} />
        </p>
        <Osso largura={132} altura={22} />
      </header>
      <CamposCarregando quantos={CAMPOS_CARREGANDO} />
      <div className={styles.rodape}>
        <Osso largura="100%" altura={52} />
      </div>
    </>
  );
}
