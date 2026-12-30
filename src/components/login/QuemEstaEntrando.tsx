import { useState } from 'react';
import { CircleX } from 'lucide-react';
import { MarcaAplicacao } from '@/components/comum/MarcaAplicacao';
import { TextoEmPalavras } from '@/components/comum/TextoEmPalavras';
import { Aviso } from '@/components/ui/Aviso';
import { BotaoDaPessoa } from '@/components/ui/BotaoDaPessoa';
import { Botao } from '@/components/ui/Botao';
import { useDados } from '@/hooks/useDados';
import { useNomeDoCondominio } from '@/providers/ProvedorCondominio';
import { useSessao } from '@/providers/ProvedorSessao';
import type { AoAbrir } from '@/providers/ProvedorSessao';
import { arrumarNomes, separarPorPerfil } from '@/regras/quemEntra';
import { buscarQuemPodeEntrar } from '@/services/sessaoService';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Entrada.module.css';

export function QuemEstaEntrando({ aoAbrir }: { aoAbrir: AoAbrir }) {
  const { entrar } = useSessao();
  const nomeDoCondominio = useNomeDoCondominio();
  const { dados, falhou, tentarDeNovo } = useDados(buscarQuemPodeEntrar);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [recusou, setRecusou] = useState(false);
  const arrumacao = arrumarNomes(dados?.length ?? 0);

  const escolher = async (id: string) => {
    if (escolhida) return;
    setEscolhida(id);
    setRecusou(false);
    try {
      await entrar(id, aoAbrir);
    } catch {
      setEscolhida(null);
      setRecusou(true);
      tentarDeNovo();
    }
  };

  return (
    <div className={juntarClasses(styles.conteudo, arrumacao !== 'folgada' && arrumacao !== 'justa' && styles.largo)}>
      <MarcaAplicacao />
      <header className={juntarClasses(styles.abertura, styles.central)}>
        <h1 className={styles.titulo}>
          <TextoEmPalavras texto="Quem está entrando?" />
        </h1>
        <p className={styles.explicacao}>
          <TextoEmPalavras texto={nomeDoCondominio} />
        </p>
      </header>
      {falhou || recusou ? (
        <div className={styles.falha} data-peca="falha">
          <Aviso
            tom="negativo"
            icone={CircleX}
            titulo={falhou ? 'Não foi possível mostrar os nomes' : 'Não foi possível entrar'}
            role="alert"
          >
            <p>Tente de novo.</p>
          </Aviso>
          {falhou ? (
            <Botao variante="secondary" tamanho="lg" larguraTotal onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          ) : null}
        </div>
      ) : null}
      {separarPorPerfil(dados ?? []).map(({ titulo, pessoas }) => (
        <section key={titulo} className={styles.grupo} data-arrumacao={arrumacao} data-peca={titulo}>
          <h2>{titulo}</h2>
          <ul>
            {pessoas.map(({ id, nome }) => (
              <li key={id}>
                <BotaoDaPessoa nome={nome} escolhida={id === escolhida} aoClicar={() => escolher(id)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
