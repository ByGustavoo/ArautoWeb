import { useId, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useEnvio } from '@/hooks/useEnvio';
import {
  TAMANHO_MAXIMO_DAS_VAGAS,
  TAMANHO_MAXIMO_DO_RAMAL,
  avisarVagasRepetidas,
  prepararUnidadeEditada,
  separarVagas,
  validarRamal,
} from '@/regras/moradia';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { EditarUnidadeRequestDTO } from '@/types/dto/unidades';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { AvisoDeVagas } from './AvisoDeVagas';
import { MolduraDoFormulario } from './MolduraDoFormulario';
import { PerguntaDeRemocao } from './PerguntaDeRemocao';
import styles from './Unidades.module.css';

interface FormularioDaUnidadeProps {
  unidade: UnidadeResponseDTO;
  unidades: UnidadeResponseDTO[];
  podeExcluir: boolean;
  aoSalvar: (dados: EditarUnidadeRequestDTO) => Promise<void>;
  aoExcluir: () => Promise<void>;
  aoFechar: () => void;
}

export function FormularioDaUnidade({
  unidade: { unidade, ramal: ramalAtual, vagas: vagasAtuais },
  unidades,
  podeExcluir,
  aoSalvar,
  aoExcluir,
  aoFechar,
}: FormularioDaUnidadeProps) {
  const prefixo = useId();
  const envio = useEnvio();
  const [ramal, setRamal] = useState(ramalAtual);
  const [vagas, setVagas] = useState(vagasAtuais.join(', '));
  const [tentou, setTentou] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const erroDoRamal = validarRamal(ramal, unidade, unidades);
  const nome = formatarUnidade(unidade);

  const confirmar = () => {
    setTentou(true);
    if (erroDoRamal) document.getElementById(`${prefixo}-ramal`)?.focus();
    else envio.enviar(() => aoSalvar(prepararUnidadeEditada(ramal, vagas)));
  };

  if (excluindo) {
    return (
      <PerguntaDeRemocao
        pergunta={`Excluir ${nome}?`}
        manter="Manter"
        confirmar="Excluir unidade"
        aoManter={() => {
          setExcluindo(false);
          requestAnimationFrame(() => document.getElementById(`${prefixo}-excluir`)?.focus());
        }}
        aoConfirmar={aoExcluir}
      >
        <p>Ela não tem moradores, veículos nem movimento. Não dá para desfazer, só cadastrar de novo.</p>
      </PerguntaDeRemocao>
    );
  }

  return (
    <MolduraDoFormulario
      titulo="Editar unidade"
      salvar="Salvar mudanças"
      envio={envio}
      aoConfirmar={confirmar}
      aoFechar={aoFechar}
    >
      <CampoTexto
        id={`${prefixo}-ramal`}
        rotulo="Ramal"
        inputMode="numeric"
        maxLength={TAMANHO_MAXIMO_DO_RAMAL}
        autoComplete="off"
        erro={(tentou && erroDoRamal) || undefined}
        value={ramal}
        onChange={(evento) => setRamal(evento.target.value.replace(/\D/g, ''))}
        onBlur={() => setTentou(true)}
      />
      <CampoTexto
        id={`${prefixo}-vagas`}
        rotulo="Vagas"
        opcional
        maxLength={TAMANHO_MAXIMO_DAS_VAGAS}
        autoComplete="off"
        value={vagas}
        onChange={(evento) => setVagas(evento.target.value)}
      />
      <AvisoDeVagas texto={avisarVagasRepetidas(separarVagas(vagas), unidades, unidade)} />
      <p className={styles.proximoPasso}>
        Separe as vagas com vírgula. Moradores e veículos são editados na lista, em cada linha.
      </p>
      {podeExcluir ? (
        <Botao
          id={`${prefixo}-excluir`}
          variante="ghost"
          className={styles.excluir}
          icone={Trash2}
          onClick={() => setExcluindo(true)}
        >
          Excluir unidade
        </Botao>
      ) : null}
    </MolduraDoFormulario>
  );
}
