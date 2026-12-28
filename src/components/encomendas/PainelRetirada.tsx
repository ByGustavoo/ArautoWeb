import { Check, PackageCheck } from 'lucide-react';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverEncomenda, listarQuemPodiaRetirar } from '@/regras/encomendas';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RetiradaResponseDTO } from '@/types/dto/encomendas';
import { escreverMomento } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { CicloDaEncomenda } from './CicloDaEncomenda';
import ciclo from './CicloDaEncomenda.module.css';
import styles from './Encomendas.module.css';

interface PainelRetiradaProps {
  retirada: RetiradaResponseDTO;
  moradores: MoradorResponseDTO[];
}

export function PainelRetirada({ retirada, moradores }: PainelRetiradaProps) {
  const { unidade, ramal, destinatario, retiradaPor, retiradaEm, entreguePor, diasParada } = retirada;

  return (
    <>
      <header className={styles.identificacao}>
        <div>
          <h2>{formatarUnidade(unidade)}</h2>
          <p>Ramal {ramal}</p>
        </div>
        <span className={juntarClasses(styles.selo, styles.seloDeRetirada)}>
          <PackageCheck size={14} strokeWidth={2} aria-hidden="true" />
          Retirada
        </span>
      </header>
      <div>
        <p className={styles.conteudo}>{descreverEncomenda(retirada)}</p>
        <p className={styles.dias}>Para {destinatario}</p>
      </div>
      <CicloDaEncomenda encomenda={retirada} dias={diasParada}>
        <p className={ciclo.titulo}>
          {retiradaPor} retirou {escreverMomento(retiradaEm, AGORA_FICTICIO)}
        </p>
        <p className={ciclo.detalhe}>{entreguePor} entregou</p>
      </CicloDaEncomenda>
      <section className={styles.moradores} aria-labelledby="quem-retirou">
        <h3 className={styles.pergunta} id="quem-retirou">
          Quem retirou
        </h3>
        <ul>
          {listarQuemPodiaRetirar(retirada, moradores).map(({ nome, detalhe, retirou }) => (
            <li key={nome} className={retirou ? styles.retirou : undefined}>
              <span className={styles.marca}>
                {retirou ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
              </span>
              {nome}
              <span>{detalhe}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
