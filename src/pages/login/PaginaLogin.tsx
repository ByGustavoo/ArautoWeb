import { useMemo } from 'react';
import { BotaoTema } from '@/components/comum/BotaoTema';
import { MaqueteCondominio } from '@/components/login/MaqueteCondominio';
import type { RespostaNoPortao } from '@/components/login/MaqueteCondominio';
import { PrimeiraVez } from '@/components/login/PrimeiraVez';
import { QuemEstaEntrando } from '@/components/login/QuemEstaEntrando';
import { espalharTema } from '@/components/login/transicaoDoTema';
import { useMomentoDoLogin } from '@/hooks/useMomentoDoLogin';
import { usePecasQueDeslizam } from '@/hooks/usePecasQueDeslizam';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import { primeiroNome } from '@/regras/passagemDeTurno';
import styles from './PaginaLogin.module.css';

export function PaginaLogin() {
  const { preparado } = useSessao();
  useTituloDaAba(preparado ? 'Quem está entrando?' : 'Primeira vez');
  const { momento, quemEntra, despedir } = useMomentoDoLogin(preparado ? 'nomes' : 'preparo');
  const painel = usePecasQueDeslizam<HTMLElement>(momento === 'saindo');
  const resposta = useMemo<RespostaNoPortao | null>(
    () => (quemEntra ? { tipo: 'liberada', detalhe: `Olá, ${primeiroNome(quemEntra.nome)}` } : null),
    [quemEntra],
  );

  return (
    <div className={styles.tela} data-momento={momento ?? undefined} aria-busy={momento === 'saindo' || undefined}>
      <main ref={painel} className={styles.painel}>
        {preparado ? <QuemEstaEntrando aoAbrir={despedir} /> : <PrimeiraVez />}
      </main>
      <MaqueteCondominio className={styles.cena} resposta={resposta} />
      <BotaoTema className={styles.tema} aoTrocar={espalharTema} />
    </div>
  );
}
