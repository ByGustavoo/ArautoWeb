import { Ban, Check } from 'lucide-react';
import { descreverSituacao } from '@/regras/regrasDeAcesso';
import type { RegraDeAcesso } from '@/regras/regrasDeAcesso';
import { valeEm } from '@/regras/statusDaConsulta';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Autorizacoes.module.css';

export function SeloDaRegra({ regra, hoje }: { regra: RegraDeAcesso; hoje: string }) {
  if (regra.tipo === 'BLOQUEIO') {
    return (
      <span className={juntarClasses(styles.selo, styles.bloqueado)}>
        <Ban size={13} strokeWidth={2} aria-hidden="true" />
        Bloqueado
      </span>
    );
  }
  const { validade, entrouEm } = regra.autorizacao;
  const vale = valeEm(validade, hoje);
  return (
    <span className={juntarClasses(styles.selo, vale ? (entrouEm ? styles.entrou : styles.vale) : styles.proximo)}>
      {vale && entrouEm ? <Check size={13} strokeWidth={2} aria-hidden="true" /> : null}
      {descreverSituacao(regra.autorizacao, hoje)}
    </span>
  );
}
