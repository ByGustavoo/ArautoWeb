import { Placa } from '@/components/comum/Placa';
import { Osso } from '@/components/ui/Esqueleto';
import { MenuDeAcoes } from '@/components/ui/MenuDeAcoes';
import type { AcaoDoMenu } from '@/components/ui/MenuDeAcoes';
import { descreverAutorizacao, descreverMotivo } from '@/regras/regrasDeAcesso';
import type { RegraDeAcesso } from '@/regras/regrasDeAcesso';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { variar } from '@/utils/variar';
import { SeloDaRegra } from './SeloDaRegra';
import styles from './Autorizacoes.module.css';

const LINHAS_CARREGANDO = 10;

export function chaveDaRegra(regra: RegraDeAcesso): string {
  return regra.tipo === 'BLOQUEIO' ? `bloqueio-${regra.bloqueio.id}` : `autorizacao-${regra.autorizacao.id}`;
}

export function idDoMenu(chave: string): string {
  return `menu-${chave}`;
}

interface ListaDeRegrasProps {
  regras: RegraDeAcesso[];
  hoje: string;
  chaveAberta: string | null;
  acoesDe: (regra: RegraDeAcesso) => AcaoDoMenu[];
}

export function ListaDeRegras({ regras, hoje, chaveAberta, acoesDe }: ListaDeRegrasProps) {
  return (
    <ul className={styles.lista}>
      {regras.map((regra) => {
        const chave = chaveDaRegra(regra);
        const { nome, placa } = regra.tipo === 'BLOQUEIO' ? regra.bloqueio : regra.autorizacao;
        return (
          <li key={chave} className={styles.linha} aria-current={chave === chaveAberta || undefined}>
            <div className={styles.pessoa}>
              <strong>{nome ?? 'Só a placa'}</strong>
              <span>
                {regra.tipo === 'BLOQUEIO'
                  ? descreverMotivo(regra.bloqueio.motivo)
                  : descreverAutorizacao(regra.autorizacao, hoje)}
              </span>
            </div>
            <div className={styles.placa}>{placa ? <Placa>{placa}</Placa> : null}</div>
            <div className={styles.unidade}>
              {regra.tipo === 'AUTORIZACAO' ? formatarUnidade(regra.autorizacao.unidade) : null}
            </div>
            <div className={styles.situacao}>
              <SeloDaRegra regra={regra} hoje={hoje} />
            </div>
            <MenuDeAcoes id={idDoMenu(chave)} rotulo={`Ações para ${nome ?? `a placa ${placa}`}`} acoes={acoesDe(regra)} />
          </li>
        );
      })}
    </ul>
  );
}

export function RegrasCarregando() {
  return (
    <ul className={styles.lista}>
      {Array.from({ length: LINHAS_CARREGANDO }, (_, linha) => (
        <li key={linha} className={styles.linha}>
          <div className={styles.pessoa}>
            <strong>
              <Osso largura={variar(linha, 78, 124)} />
            </strong>
            <span>
              <Osso largura={variar(linha + 4, 170, 270)} />
            </span>
          </div>
          <div className={styles.placa}>{linha % 2 === 0 ? <Osso largura={72} /> : null}</div>
          <div className={styles.unidade}>{linha > 3 ? <Osso largura={56} /> : null}</div>
          <div className={styles.situacao}>
            <Osso largura={variar(linha, 74, 116)} altura={22} />
          </div>
          <Osso largura={34} altura={34} />
        </li>
      ))}
    </ul>
  );
}
