import { useId } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import type { EscolhaDePessoa as Escolha } from '@/regras/escolhaDePessoa';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import { juntarClasses } from '@/utils/juntarClasses';
import { variar } from '@/utils/variar';
import { CampoTexto } from './CampoTexto';
import { Osso } from './Esqueleto';
import styles from './EscolhaDePessoa.module.css';

const PESSOAS_EM_UMA_COLUNA = 3;

interface EscolhaDePessoaProps {
  rotulo: string;
  rotuloDaOutra?: string;
  pessoas: { nome: string; detalhe: string }[];
  escolha: Escolha;
  aoMudar: (escolha: Escolha) => void;
  erro: string | null;
  grande?: boolean;
  compacta?: boolean;
}

export function EscolhaDePessoa({
  rotulo,
  rotuloDaOutra,
  pessoas,
  escolha,
  aoMudar,
  erro,
  grande = false,
  compacta = false,
}: EscolhaDePessoaProps) {
  const grupo = useId();
  const idErro = `${grupo}-erro`;
  const erroDoGrupo = escolha.outraPessoa ? null : erro;

  return (
    <div
      className={juntarClasses(
        styles.opcoes,
        compacta && styles.compactas,
        grande && styles.grandes,
        grande && pessoas.length > PESSOAS_EM_UMA_COLUNA && styles.emColunas,
      )}
      role="radiogroup"
      aria-label={rotulo}
      aria-describedby={erroDoGrupo ? idErro : undefined}
    >
      {pessoas.map(({ nome, detalhe }) => (
        <Opcao
          key={nome}
          grupo={grupo}
          rotulo={nome}
          detalhe={detalhe}
          marcada={!escolha.outraPessoa && escolha.escolhido === nome}
          aoMarcar={() => aoMudar({ ...escolha, escolhido: nome, outraPessoa: false })}
        />
      ))}
      {rotuloDaOutra ? (
        <Opcao
          grupo={grupo}
          rotulo="Outra pessoa"
          detalhe={compacta ? 'Digitar o nome' : undefined}
          marcada={escolha.outraPessoa}
          aoMarcar={() => aoMudar({ ...escolha, outraPessoa: true })}
        />
      ) : null}
      {erroDoGrupo ? (
        <p className={styles.erro} id={idErro} role="alert">
          <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
          {erroDoGrupo}
        </p>
      ) : null}
      {rotuloDaOutra && escolha.outraPessoa ? (
        <CampoTexto
          className={styles.nomeDaOutra}
          rotulo={rotuloDaOutra}
          maxLength={TAMANHO_MAXIMO_DO_NOME}
          autoComplete="off"
          erro={erro ?? undefined}
          value={escolha.nomeDaOutra}
          onChange={(evento) => aoMudar({ ...escolha, nomeDaOutra: evento.target.value })}
        />
      ) : null}
    </div>
  );
}

interface OpcaoProps {
  grupo: string;
  rotulo: string;
  detalhe?: string;
  marcada: boolean;
  aoMarcar: () => void;
}

function Opcao({ grupo, rotulo, detalhe, marcada, aoMarcar }: OpcaoProps) {
  return (
    <label className={styles.opcao}>
      <input type="radio" name={grupo} checked={marcada} onChange={aoMarcar} />
      <span className={styles.circulo}>
        {marcada ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : null}
      </span>
      <span className={styles.nome}>{rotulo}</span>
      {detalhe ? <span className={styles.detalhe}>{detalhe}</span> : null}
    </label>
  );
}

export function PessoasCarregando({ quantas, compacta = false }: { quantas: number; compacta?: boolean }) {
  return (
    <div className={juntarClasses(styles.opcoes, compacta && styles.compactas)}>
      {Array.from({ length: quantas }, (_, linha) => (
        <div key={linha} className={styles.opcao}>
          <span className={styles.circulo} />
          <span className={styles.nome}>
            <Osso largura={variar(linha, 86, 132)} />
          </span>
          <span className={styles.detalhe}>
            <Osso largura={104} />
          </span>
        </div>
      ))}
    </div>
  );
}
