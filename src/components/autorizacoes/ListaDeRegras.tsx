import { Placa } from '@/components/comum/Placa';
import { MenuDeAcoes } from '@/components/ui/MenuDeAcoes';
import type { AcaoDoMenu } from '@/components/ui/MenuDeAcoes';
import { descreverAutorizacao, descreverMotivo } from '@/regras/regrasDeAcesso';
import type { RegraDeAcesso } from '@/regras/regrasDeAcesso';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { SeloDaRegra } from './SeloDaRegra';
import styles from './Autorizacoes.module.css';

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
