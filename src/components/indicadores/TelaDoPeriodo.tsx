import { useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AvisoDaLista } from '@/components/portaria/EstadosDaLista';
import { Botao } from '@/components/ui/Botao';
import { Esqueleto } from '@/components/ui/Esqueleto';
import { useDados } from '@/hooks/useDados';
import { useDadosVisiveis } from '@/hooks/useDadosVisiveis';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { useUsuario } from '@/providers/ProvedorSessao';
import { escreverPeriodo, lerPeriodo } from '@/regras/movimentoNoPeriodo';
import type { PeriodoRequestDTO } from '@/types/dto/dashboard';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';
import { diasEntre } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import { EscolhaDePeriodo } from './EscolhaDePeriodo';
import styles from './TelaDoPeriodo.module.css';

interface TelaDoPeriodoProps<Dados> {
  titulo: string;
  tituloDaFalha: string;
  descrever: (periodo: PeriodoRequestDTO) => string;
  buscar: (periodo: PeriodoRequestDTO, usuario: UsuarioResponseDTO) => Promise<Dados>;
  esqueleto: (dias: number) => ReactNode;
  children: (dados: Dados) => ReactNode;
}

export function TelaDoPeriodo<Dados>({
  titulo,
  tituloDaFalha,
  descrever,
  buscar,
  esqueleto,
  children,
}: TelaDoPeriodoProps<Dados>) {
  useTituloDaAba(titulo);
  const usuario = useUsuario();
  const [parametros, setParametros] = useSearchParams();
  const periodo = useMemo(() => lerPeriodo(parametros, AGORA_FICTICIO), [parametros]);
  const buscarNoPeriodo = useCallback(() => buscar(periodo, usuario), [buscar, periodo, usuario]);
  const { dados, falhou, tentarDeNovo } = useDados(buscarNoPeriodo, { comEsqueleto: true });
  const visiveis = useDadosVisiveis(dados, falhou);

  return (
    <div className={styles.tela}>
      <header className={styles.topo}>
        <div>
          <h1>{titulo}</h1>
          <p aria-live="polite">{descrever(periodo)}</p>
        </div>
        <EscolhaDePeriodo
          periodo={periodo}
          agora={AGORA_FICTICIO}
          aoMudar={(novo) => setParametros(escreverPeriodo(novo, AGORA_FICTICIO))}
        />
      </header>
      {visiveis ? (
        <div className={juntarClasses(styles.conteudo, !dados && styles.atualizando)} aria-busy={!dados}>
          {children(visiveis)}
        </div>
      ) : falhou ? (
        <section className={styles.semDados}>
          <AvisoDaLista
            titulo={tituloDaFalha}
            texto="Confira a conexão e tente de novo."
            acao={
              <Botao variante="secondary" tamanho="sm" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            }
          />
        </section>
      ) : (
        <Esqueleto className={styles.conteudo}>{esqueleto(diasEntre(periodo.inicio, periodo.fim) + 1)}</Esqueleto>
      )}
    </div>
  );
}
