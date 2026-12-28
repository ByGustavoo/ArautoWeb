import { useId } from 'react';
import { Check, CircleAlert, Phone } from 'lucide-react';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { EscolhaDeQuemLiberou } from '@/regras/validacaoEntrada';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './Cracha.module.css';

export const NINGUEM_LIBEROU: EscolhaDeQuemLiberou = { escolhido: null, outraPessoa: false, nomeDaOutra: '' };

interface ConfirmarComMoradorProps {
  destino: UnidadeResponseDTO;
  escolha: EscolhaDeQuemLiberou;
  aoMudar: (escolha: EscolhaDeQuemLiberou) => void;
  erro: string | null;
}

export function ConfirmarComMorador({ destino, escolha, aoMudar, erro }: ConfirmarComMoradorProps) {
  const grupo = useId();
  const idErro = `${grupo}-erro`;
  const erroDoGrupo = erro && !escolha.outraPessoa ? erro : null;

  return (
    <>
      <div className={styles.ramal}>
        <span>
          <Phone size={22} strokeWidth={2} aria-hidden="true" />
          Interfone para a {formatarUnidade(destino.unidade)}
        </span>
        <strong>{destino.ramal}</strong>
      </div>
      <fieldset className={styles.liberacao} aria-describedby={erroDoGrupo ? idErro : undefined}>
        <legend>Quem liberou?</legend>
        <div className={styles.opcoes}>
          {destino.moradores.map(({ nome }) => (
            <Opcao
              key={nome}
              grupo={grupo}
              rotulo={nome}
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
        </div>
        {erroDoGrupo ? (
          <p className={styles.erro} id={idErro} role="alert">
            <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
            {erroDoGrupo}
          </p>
        ) : null}
        {escolha.outraPessoa ? (
          <CampoTexto
            className={styles.outraPessoa}
            rotulo="Nome de quem liberou"
            maxLength={TAMANHO_MAXIMO_DO_NOME}
            autoComplete="off"
            erro={erro ?? undefined}
            value={escolha.nomeDaOutra}
            onChange={(evento) => aoMudar({ ...escolha, nomeDaOutra: evento.target.value })}
          />
        ) : null}
      </fieldset>
    </>
  );
}

interface OpcaoProps {
  grupo: string;
  rotulo: string;
  marcada: boolean;
  aoMarcar: () => void;
}

function Opcao({ grupo, rotulo, marcada, aoMarcar }: OpcaoProps) {
  return (
    <label className={styles.opcao}>
      <input type="radio" name={grupo} checked={marcada} onChange={aoMarcar} />
      {marcada ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
      {rotulo}
    </label>
  );
}
