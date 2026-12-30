import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { EscolhaDePessoa } from '@/components/ui/EscolhaDePessoa';
import { NINGUEM_ESCOLHIDO } from '@/regras/escolhaDePessoa';
import { precisaDeNovoTitular } from '@/regras/moradia';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { RemoverMoradorRequestDTO } from '@/types/dto/unidades';
import { juntarClasses } from '@/utils/juntarClasses';
import { PerguntaDeRemocao } from './PerguntaDeRemocao';
import styles from './PaginaDaUnidade.module.css';

interface RemoverMoradorProps {
  morador: MoradorResponseDTO;
  moradores: MoradorResponseDTO[];
  aoRemover: (dados: RemoverMoradorRequestDTO) => Promise<void>;
  aoManter: () => void;
}

export function RemoverMorador({ morador: { nome }, moradores, aoRemover, aoManter }: RemoverMoradorProps) {
  const outros = moradores.filter((outro) => outro.nome !== nome);
  const troca = precisaDeNovoTitular(moradores, nome);
  const unico = troca && outros.length === 1 ? (outros[0]?.nome ?? null) : null;
  const [escolha, setEscolha] = useState({ ...NINGUEM_ESCOLHIDO, escolhido: unico });
  const [tentou, setTentou] = useState(false);
  const faltaEscolher = troca && !escolha.escolhido;

  return (
    <PerguntaDeRemocao
      pergunta={`Remover ${nome} da unidade?`}
      manter="Manter"
      confirmar="Remover"
      aoManter={aoManter}
      podeConfirmar={() => {
        setTentou(true);
        return !faltaEscolher;
      }}
      aoConfirmar={() => aoRemover({ nome, novoTitular: troca ? escolha.escolhido : null })}
    >
      <p>
        {unico ? `${unico} passa a ser titular. ` : ''}O que {nome.split(' ')[0]} retirou e liberou continua na lista da unidade.
      </p>
      {troca && !unico ? (
        <>
          <p className={juntarClasses(styles.escolha, tentou && faltaEscolher && styles.falta)} role="status">
            {tentou && faltaEscolher ? <CircleAlert size={15} strokeWidth={2} aria-hidden="true" /> : null}
            {tentou && faltaEscolher ? 'Falta escolher quem passa a ser titular.' : 'Escolha quem passa a ser titular:'}
          </p>
          <EscolhaDePessoa
            rotulo="Quem passa a ser titular"
            pessoas={outros.map((outro) => ({ nome: outro.nome, detalhe: '' }))}
            escolha={escolha}
            aoMudar={(nova) => setEscolha({ ...nova })}
            erro={null}
          />
        </>
      ) : null}
    </PerguntaDeRemocao>
  );
}
