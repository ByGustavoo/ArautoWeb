import { useId } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { EscolhaDeQuemLiberou as Escolha } from '@/regras/validacaoEntrada';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import styles from './Registro.module.css';

interface EscolhaDeQuemLiberouProps {
  moradores: MoradorResponseDTO[];
  escolha: Escolha;
  aoMudar: (escolha: Escolha) => void;
  erro: string | null;
}

export function EscolhaDeQuemLiberou({ moradores, escolha, aoMudar, erro }: EscolhaDeQuemLiberouProps) {
  const grupo = useId();
  const idErro = `${grupo}-erro`;
  const erroDoGrupo = escolha.outraPessoa ? null : erro;

  return (
    <div
      className={styles.opcoes}
      role="radiogroup"
      aria-label="Quem liberou?"
      aria-describedby={erroDoGrupo ? idErro : undefined}
    >
      {moradores.map(({ nome, titular }) => (
        <Opcao
          key={nome}
          grupo={grupo}
          rotulo={nome}
          detalhe={titular ? 'Titular' : 'Mora na unidade'}
          marcada={!escolha.outraPessoa && escolha.escolhido === nome}
          aoMarcar={() => aoMudar({ ...escolha, escolhido: nome, outraPessoa: false })}
        />
      ))}
      <Opcao
        grupo={grupo}
        rotulo="Outra pessoa"
        marcada={escolha.outraPessoa}
        aoMarcar={() => aoMudar({ ...escolha, outraPessoa: true })}
      />
      {erroDoGrupo ? (
        <p className={styles.erro} id={idErro} role="alert">
          <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
          {erroDoGrupo}
        </p>
      ) : null}
      {escolha.outraPessoa ? (
        <CampoTexto
          className={styles.nomeDaOutra}
          rotulo="Nome de quem liberou"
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
